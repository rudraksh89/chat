import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName : {
    type : String,
    required : true,
  },
  username : {
    type : String,
    required : true,
    unique : true,
  },
  email : {
    type : String,
    required : true,
    unique : true,   // ← one account per email
    lowercase : true,
    trim : true,
  },
  password : {
    type : String,
    required : true,
    minLength : 6,
  },
  gender : {
    type : String,
    required : true,
    enum  : ["male","female"],
  },
  profilePic : {
    type : String,
    default : "",
  }
},{timestamps:true})

const User = mongoose.model("user",userSchema);

export default User;
