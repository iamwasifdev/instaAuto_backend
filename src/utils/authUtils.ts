import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.ts';
import Admin from '../models/Admin.ts';
import Driver from '../models/Driver.ts';

dotenv.config();

// This is the secret key used to sign your tokens. 
// In production, this should be in your .env file.
const JWT_SECRET = process.env.JWT_SECRET || 'kashmir_auto_super_secret_key';

/**
 * Generates a JWT Token for a user or driver.
 * @param id - The MongoDB _id of the user/driver
 * @param role - Identify if they are a 'user' or 'driver'
 */
export const generateToken = (id: string, role: 'user' | 'driver'|'admin'): string => {
  return jwt.sign({ id, role }, JWT_SECRET, {
    expiresIn: '30d', // Token lasts for 30 days
  });
};

/**
 * Hashes a plain text password using bcrypt.
 * Example: turns "123456" into "$2a$10$XyZ..."
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(6); // 10 rounds of salting
  return await bcrypt.hash(password, salt) as string;
};

/**
 * Compares a plain text password with a hashed password.
 * Used during Login.
 */
export const comparePassword = async (enteredPassword: string, storedHash: string): Promise<boolean> => {
  return await bcrypt.compare(enteredPassword, storedHash);
};

export async function doesPhoneNumberExists(phoneNumber:string,countryCode:string,autoNumber?:string) {

  const user=await User.findOne({phoneNumber,countryCode})
  if(user){
  return {found:true,user}
  }  
    const driver=await Driver.findOne({
      $or : [

        { phoneNumber,countryCode},
       ...(autoNumber ?[{ autoNumber}] :[])

      ]
     
    
    })
    console.log("driver field:",driver)
  if(driver){
  return  {found:true,driver}
  }  
    const admin=await Admin.findOne({phoneNumber,countryCode})
  if(admin){
  return {found:true,admin}
  }  

  else{
   return {found:false}
  }

} 