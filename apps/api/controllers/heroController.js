const { AppDataSource } = require('../config/database');
const { isUniqueConstraintError } = require('../utils/sqliteConstraints');
const {
  isValidName,
  isValidAbility,
  isValidCategory,
  isValidOrigin,
  isValidLevel,
  heroNames,
  abilities,
} = require('../validators/heroValidators');

// CREATE - Adicionar herói ao time
const createHero = async (req, res) => {
  try {
    const { nome, habilidade, nivel = 1, categoria, origem } = req.body;
    const userId = req.user.userId;

    // Validações obrigatórias
    if (!nome || !habilidade) {
      return res.status(400).json({ error: 'Nome e habilidade são obrigatórios' });
    }

    // Validar nome
    if (!isValidName(nome)) {
      return res.status(400).json({
        error: 'Nome de herói inválido',
        nomesValidos: heroNames,
      });
    }

    // Validar habilidade
    if (!isValidAbility(habilidade)) {
      return res.status(400).json({
        error: 'Habilidade inválida',
        habilidadesValidas: abilities,
      });
    }

    // Validar nível
    if (!isValidLevel(nivel)) {
      return res.status(400).json({ error: 'Nível deve ser um número inteiro entre 1 e 100' });
    }

    // Validar categoria
    if (categoria && !isValidCategory(categoria)) {
      return res.status(400).json({ error: 'Categoria inválida' });
    }

    // Validar origem
    if (!isValidOrigin(origem)) {
      return res.status(400).json({ error: 'Origem inválida' });
    }

    const heroRepo = AppDataSource.getRepository('Hero');

    const hero = await heroRepo.save(
      {
        userId,
        nome,
        habilidade,
        nivel,
        categoria: categoria || 'Herói',
        origem: origem ?? null,
      },
      { transaction: false },
    );

    return res.status(201).json({
      message: 'Herói adicionado ao time com sucesso!',
      hero,
    });
  } catch (error) {
    if (isUniqueConstraintError(error, 'heroes_team.userId, heroes_team.nome')) {
      return res.status(409).json({ error: 'Este herói já está no seu time' });
    }
    console.error('Erro ao criar herói:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// READ - Listar time de heróis
const getHeroes = async (req, res) => {
  try {
    const userId = req.user.userId;
    const heroRepo = AppDataSource.getRepository('Hero');

    const heroes = await heroRepo.find({
      where: { userId },
      order: { nivel: 'DESC', createdAt: 'ASC' },
    });

    return res.json({
      message: 'Time de heróis encontrado',
      totalHeroes: heroes.length,
      team: heroes,
    });
  } catch (error) {
    console.error('Erro ao buscar heróis:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// READ - Buscar herói específico
const getHero = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const heroRepo = AppDataSource.getRepository('Hero');

    const hero = await heroRepo.findOne({
      where: { id: parseInt(id), userId },
    });

    if (!hero) {
      return res.status(404).json({ error: 'Herói não encontrado no seu time' });
    }

    return res.json({
      message: 'Herói encontrado',
      hero,
    });
  } catch (error) {
    console.error('Erro ao buscar herói:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// UPDATE - Atualizar herói
const updateHero = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, habilidade, nivel, categoria, origem } = req.body;
    const userId = req.user.userId;
    const heroRepo = AppDataSource.getRepository('Hero');

    const hero = await heroRepo.findOne({
      where: { id: parseInt(id), userId },
    });

    if (!hero) {
      return res.status(404).json({ error: 'Herói não encontrado no seu time' });
    }

    // Validações se campos foram fornecidos
    if (nome && !isValidName(nome)) {
      return res.status(400).json({ error: 'Nome de herói inválido' });
    }

    if (habilidade && !isValidAbility(habilidade)) {
      return res.status(400).json({ error: 'Habilidade inválida' });
    }

    if (nivel !== undefined && !isValidLevel(nivel)) {
      return res.status(400).json({ error: 'Nível deve ser um número inteiro entre 1 e 100' });
    }

    if (categoria && !isValidCategory(categoria)) {
      return res.status(400).json({ error: 'Categoria inválida' });
    }

    if (!isValidOrigin(origem)) {
      return res.status(400).json({ error: 'Origem inválida' });
    }

    await heroRepo.update(id, {
      nome: nome || hero.nome,
      habilidade: habilidade || hero.habilidade,
      nivel: nivel ?? hero.nivel,
      categoria: categoria || hero.categoria,
      origem: origem !== undefined ? origem : hero.origem,
    });

    const updatedHero = await heroRepo.findOneBy({ id: parseInt(id) });

    return res.json({
      message: 'Herói atualizado com sucesso!',
      hero: updatedHero,
    });
  } catch (error) {
    if (isUniqueConstraintError(error, 'heroes_team.userId, heroes_team.nome')) {
      return res.status(409).json({ error: 'Este herói já está no seu time' });
    }
    console.error('Erro ao atualizar herói:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// DELETE - Remover herói do time
const deleteHero = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const heroRepo = AppDataSource.getRepository('Hero');

    const hero = await heroRepo.findOne({
      where: { id: parseInt(id), userId },
    });

    if (!hero) {
      return res.status(404).json({ error: 'Herói não encontrado no seu time' });
    }

    await heroRepo.delete(id);

    return res.json({
      message: `${hero.nome} foi removido do seu time!`,
    });
  } catch (error) {
    console.error('Erro ao deletar herói:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

module.exports = {
  createHero,
  getHeroes,
  getHero,
  updateHero,
  deleteHero,
};
