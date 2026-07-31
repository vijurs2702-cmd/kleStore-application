const mongoose = require('mongoose');


const connectDB = async ()=>{
try{
   await mongoose.connect(process.env.MONGODB_URL);
   console.log("DataBase is  connected")
   }catch(error){
    console.log("Database is not connected",error);
   }
}

module.exports = connectDB;