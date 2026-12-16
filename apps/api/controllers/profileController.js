const sharp = require('sharp');
const { AppDataSource } = require('../config/database');

const limits = { displayName: 60, bio: 280 };

async function makeThumbnail(photo) {
  const prefix = typeof photo === 'string' && /^data:image\/(jpeg|png|webp);base64,/.exec(photo);
  if (!prefix) return null;
  const input = Buffer.from(photo.slice(prefix[0].length), 'base64');
  if (input.length > 2 * 1024 * 1024 || !input.length) return null;

  try {
    const image = sharp(input, { limitInputPixels: 32_000_000 });
    const { format } = await image.metadata();
    if (format !== prefix[1]) return null;
    const thumbnail = await image.autoOrient().resize(320, 320).webp().toBuffer();
    return 'data:image/webp;base64,' + thumbnail.toString('base64');
  } catch {
    return null;
  }
}

async function getProfile(req, res, next) {
  try {
    const profile = await AppDataSource.getRepository('User').findOne({
      select: { username: true, displayName: true, bio: true, photo: true },
      where: { id: req.user.userId },
    });
    if (!profile) return res.status(401).json({ error: 'Conta não encontrada.' });
    return res.set('Cache-Control', 'no-store').json({ profile });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  const body = req.body ?? {};
  const fields = Object.keys(body);
  if (!fields.length || fields.some((field) => field !== 'photo' && !Object.hasOwn(limits, field))) {
    return res.status(400).json({ error: 'Envie apenas nome de exibição, biografia ou foto.' });
  }

  const changes = {};
  for (const [field, max] of Object.entries(limits)) {
    if (!Object.hasOwn(body, field)) continue;
    const value = body[field];
    if (typeof value !== 'string' || value.length > max) {
      const label = field === 'bio' ? 'Biografia' : 'Nome de exibição';
      return res.status(400).json({ error: `${label} deve ter até ${max} caracteres.` });
    }
    changes[field] = value.trim() || null;
  }

  if (Object.hasOwn(body, 'photo')) {
    changes.photo = body.photo === null ? null : await makeThumbnail(body.photo);
    if (body.photo !== null && !changes.photo) {
      return res.status(400).json({ error: 'Escolha uma foto JPG, PNG ou WebP válida de até 2 MB.' });
    }
  }

  try {
    await AppDataSource.getRepository('User').update(req.user.userId, changes);
    return getProfile(req, res, next);
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateProfile };
