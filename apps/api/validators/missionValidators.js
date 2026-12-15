const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateAttempt({ memberIds, requestId }, maxMembers) {
  if (typeof requestId !== 'string' || !uuidV4.test(requestId)) {
    return 'O campo requestId deve conter um UUID v4.';
  }
  if (
    !Array.isArray(memberIds) ||
    !memberIds.length ||
    memberIds.length > maxMembers ||
    !memberIds.every((id) => Number.isSafeInteger(id) && id > 0) ||
    new Set(memberIds).size !== memberIds.length
  ) {
    return 'Confira os integrantes da escalação.';
  }
  return null;
}

module.exports = { validateAttempt };
