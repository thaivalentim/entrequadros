const {
  nome: heroNames,
  habilidade: abilities,
  categoria: categories,
  origem: origins,
} = require('../../../shared/heroes/options.json');

function isValidOrigin(origin) {
  return origin === undefined || origin === null || origins.includes(origin);
}

function isValidLevel(level) {
  return Number.isInteger(level) && level >= 1 && level <= 100;
}

module.exports = {
  heroNames,
  abilities,
  isValidName: (name) => heroNames.includes(name),
  isValidAbility: (ability) => abilities.includes(ability),
  isValidCategory: (category) => categories.includes(category),
  isValidOrigin,
  isValidLevel,
};
