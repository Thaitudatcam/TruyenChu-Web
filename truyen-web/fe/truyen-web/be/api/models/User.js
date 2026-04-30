module.exports = {
  tableName: 'users',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    name: { type: 'string', required: true },
    email: { type: 'string', required: true, unique: true },
    password: { type: 'string', required: true },
    displayName: { type: 'string', defaultsTo: '' },  // THÊM DÒNG NÀY
    role: { type: 'string', defaultsTo: 'reader' }
  }
};