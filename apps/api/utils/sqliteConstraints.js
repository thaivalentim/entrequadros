function isUniqueConstraintError(error, columns) {
  const driverError = error.driverError;
  return (
    driverError?.code === 'SQLITE_CONSTRAINT' &&
    driverError.message === `SQLITE_CONSTRAINT: UNIQUE constraint failed: ${columns}`
  );
}

module.exports = { isUniqueConstraintError };
