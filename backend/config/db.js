const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMongoConnected = false;
const fallbackDir = path.join(__dirname, '../data_fallback');

if (!fs.existsSync(fallbackDir)) {
  fs.mkdirSync(fallbackDir, { recursive: true });
}

const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI;

    console.log("MONGO_URI =", connStr);
    console.log("Connecting to database...");

    await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 5000
    });

    isMongoConnected = true;
    console.log("✅ MongoDB Connected");
  } catch (err) {
    isMongoConnected = false;
    console.log("⚠️ MongoDB unavailable. Using JSON fallback.");
    console.log(err.message);
  }
};


const getJsonCollection = (collectionName) => {
  const filePath = path.join(fallbackDir, `${collectionName}.json`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
  }

  const read = () => {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (e) {
      return [];
    }
  };

  const write = (data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  };

  return {
    find: async (filter = {}) => {
      let list = read();
      return list.filter(item => {
        for (let key in filter) {
          if (filter[key] === undefined) continue;
          if (filter[key] instanceof RegExp) {
            if (!filter[key].test(item[key] || '')) return false;
          } else if (typeof filter[key] === 'object' && filter[key] !== null) {
            // Support simple operators like $regex or $ne
            if (filter[key].$regex) {
              const regex = new RegExp(filter[key].$regex, filter[key].$options || '');
              if (!regex.test(item[key] || '')) return false;
            } else if (filter[key].$ne) {
              if (item[key] === filter[key].$ne) return false;
            }
          } else {
            if (item[key] !== filter[key]) return false;
          }
        }
        return true;
      });
    },
    findOne: async (filter = {}) => {
      let list = read();
      return list.find(item => {
        for (let key in filter) {
          if (filter[key] === undefined) continue;
          if (item[key] !== filter[key]) return false;
        }
        return true;
      }) || null;
    },
    findById: async (id) => {
      let list = read();
      return list.find(item => item._id === id) || null;
    },
    create: async (data) => {
      let list = read();
      const newItem = {
        _id: Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data
      };
      list.push(newItem);
      write(list);
      return newItem;
    },
    findByIdAndUpdate: async (id, update = {}, options = {}) => {
      let list = read();
      let idx = list.findIndex(item => item._id === id);
      if (idx === -1) return null;
      list[idx] = {
        ...list[idx],
        ...update,
        updatedAt: new Date().toISOString()
      };
      write(list);
      return list[idx];
    },
    findByIdAndDelete: async (id) => {
      let list = read();
      let idx = list.findIndex(item => item._id === id);
      if (idx === -1) return null;
      const deleted = list.splice(idx, 1)[0];
      write(list);
      return deleted;
    },
    countDocuments: async (filter = {}) => {
      let list = read();
      return list.filter(item => {
        for (let key in filter) {
          if (item[key] !== filter[key]) return false;
        }
        return true;
      }).length;
    }
  };
};

module.exports = {
  connectDB,
  isMongo: () => isMongoConnected,
  getJsonCollection
};
