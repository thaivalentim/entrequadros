const { EntitySchema } = require('typeorm');

const MissionAttempt = new EntitySchema({
  name: 'MissionAttempt',
  tableName: 'mission_attempts',
  indices: [{ columns: ['userId', 'requestId'], unique: true }],
  columns: {
    id: { type: 'integer', primary: true, generated: true },
    userId: { type: 'integer' },
    missionId: { type: 'varchar' },
    requestId: { type: 'varchar' },
    report: { type: 'simple-json' },
    createdAt: { type: 'datetime', createDate: true },
  },
});
module.exports = { MissionAttempt };
