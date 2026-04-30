module.exports = {
  tableName: 'images',
  attributes: {
    id: { type: 'string', columnName: '_id' },
    filename: { type: 'string', required: true },     // tên file ảnh
    originalName: { type: 'string', required: true }, // tên gốc
    path: { type: 'string', required: true },         // đường dẫn lưu
    url: { type: 'string', required: true },          // URL truy cập
    size: { type: 'number' },                         // kích thước
    mimeType: { type: 'string' },                     // loại file
    relatedStory: { type: 'string' },                 // slug truyện liên quan
    createdAt: { type: 'number', autoCreatedAt: true }
  }
};