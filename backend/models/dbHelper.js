const db = require('../config/db');
const User = require('./User');
const Product = require('./Product');
const Category = require('./Category');
const Order = require('./Order');
const Review = require('./Review');

// Dynamic wrapper that routes query commands based on database availability
const createModelWrapper = (MongooseModel, collectionName) => {
  return {
    find: async (filter = {}) => {
      if (db.isMongo()) {
        return await MongooseModel.find(filter).lean();
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.find(filter);
    },
    findOne: async (filter = {}) => {
      if (db.isMongo()) {
        return await MongooseModel.findOne(filter).lean();
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.findOne(filter);
    },
    findById: async (id) => {
      if (db.isMongo()) {
        return await MongooseModel.findById(id).lean();
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.findById(id);
    },
    create: async (data) => {
      if (db.isMongo()) {
        const item = new MongooseModel(data);
        const saved = await item.save();
        return saved.toObject();
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.create(data);
    },
    findByIdAndUpdate: async (id, update, options = {}) => {
      if (db.isMongo()) {
        return await MongooseModel.findByIdAndUpdate(id, update, { new: true, runValidators: true, ...options }).lean();
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.findByIdAndUpdate(id, update, options);
    },
    findByIdAndDelete: async (id) => {
      if (db.isMongo()) {
        return await MongooseModel.findByIdAndDelete(id).lean();
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.findByIdAndDelete(id);
    },
    countDocuments: async (filter = {}) => {
      if (db.isMongo()) {
        return await MongooseModel.countDocuments(filter);
      }
      const collection = db.getJsonCollection(collectionName);
      return await collection.countDocuments(filter);
    }
  };
};

module.exports = {
  User: createModelWrapper(User, 'users'),
  Product: createModelWrapper(Product, 'products'),
  Category: createModelWrapper(Category, 'categories'),
  Order: createModelWrapper(Order, 'orders'),
  Review: createModelWrapper(Review, 'reviews')
};
