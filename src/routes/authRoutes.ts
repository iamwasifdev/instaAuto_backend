import express from 'express';
import type{ Request, Response } from 'express';
import User from '../models/User.ts';
import Driver from '../models/Driver.ts';
import { generateToken, comparePassword, doesPhoneNumberExists, hashPassword } from '../utils/authUtils.ts'; // Assuming you made the utils from previous step
import {type  AuthRequest } from '../middleware/protects.ts';
import z, { string, success } from 'zod';
import Admin, { type Iadmin } from '../models/Admin.ts';


const router = express.Router();

// --- USER AUTH --- //

// Register User
router.post('/user/register', async (req: Request, res: Response): Promise<void> => {
    try {
        const { phoneNumber, password, name,countryCode } = req.body;

      const userExists=await doesPhoneNumberExists(phoneNumber,countryCode)
        if (userExists) {
            res.status(400).json({success:false, error: 'User already exists' });
            return;
        }

        const hashedPassword = await hashPassword(password);
        const user = await User.create({ phoneNumber,countryCode, password: hashedPassword, name });

        res.status(201).json({
            _id: user._id,
            token: generateToken(user._id as unknown as string, 'user'),
            name: user.name
        });
    } catch (error) {
        res.status(500).json({success:false, error: 'Server Error' ,errorLog:error});
    }
});

// Login User
router.post('/user/login', async (req: Request, res: Response): Promise<void> => {
    try {
        const { phoneNumber, password ,countryCode} = req.body;

          const user= await User.findOne({phoneNumber, countryCode})
        if (!user) {
            res.status(400).json({ success:false, error: 'Invalid credentials' });
            return;
        }

        const isMatch = await comparePassword(password, user.password!);
        if (!isMatch) {
            res.status(400).json({ success:false, error: 'Invalid credentials' });
            return;
        }

        res.json({
            _id: user?._id,
            token: generateToken(user?._id as unknown as string, 'user'),
            name: user?.name
        });
    } catch (error) {
        res.status(500).json({ success:false, error: 'Server Error' });
    }
});

// --- DRIVER AUTH --- //

// Register Driver
router.post('/driver/register', async (req: Request, res: Response)=> {
    try {
        const { phoneNumber, password, autoNumber,name,countryCode } = req.body;
        const {found}=await doesPhoneNumberExists(phoneNumber,countryCode,autoNumber)
        if (found) {
            res.status(400).json({ success:false, error: 'User already exists' });
            return;
        }

        const hashedPassword = await hashPassword(password);

        // Defaulting isOnline to false
        const driver = await Driver.create({
            phoneNumber,
            countryCode,
            password: hashedPassword,
            autoNumber,
            isOnline: false,
            name
        });

        res.status(200).json({
            _id: driver._id,
            token: generateToken(driver._id as unknown as string, 'driver'),
            autoNumber: driver.autoNumber
        });
    } catch (error) {
        res.status(500).json({ success:false, error: 'Server Error'});
        console.log(error)
    }
});

// Login Driver
router.post('/driver/login', async (req: Request, res: Response): Promise<void> => {
    try {
        const { phoneNumber, password ,countryCode} = req.body;

        const driver = await Driver.findOne({ phoneNumber,countryCode });
        if (!driver) {
            res.status(400).json({ success:false, error: 'Invalid credentials' });
            return;
        }

        const isMatch = await comparePassword(password, driver.password!);
        if (!isMatch) {
            res.status(400).json({ success:false, error: 'Invalid credentials' });
            return;
        }

        res.json({
            _id: driver._id,
            token: generateToken(driver._id as unknown as string, 'driver'),
            autoNumber: driver.autoNumber
        });
    } catch (error) {
        res.status(500).json({ success:false, error: 'Server Error' });
    }
});


const adminSchema=z.object({
    username:z.string().min(4,"The name must be 4 charaters long"),
    password:z.string().min(5,"Password must be five charaters long"),
    phoneNumber:z.string().min(5,"Invalid number a number must be 5 digits long"),
    countryCode:z.string().max(4)//including the "+"
})

router.post("/admin/register",async function(req:Request,res:Response){

    const result=z.safeParse(adminSchema,req.body)


    if(!result.success){

        return res.status(400).json({
            success:false,
            error:z.flattenError(result.error).fieldErrors
        })

    }

    const {username,password,countryCode,phoneNumber}:z.infer<typeof adminSchema>=req.body



     const {found}=await doesPhoneNumberExists(phoneNumber,countryCode)

    if(found){

        return res.status(401).json({
            success:false,
            error:"Number is already in use"

        })


    }


    const hashedPassword=await hashPassword(password)







    try{
    const admin=await Admin.create({

        username,
        password:hashedPassword,
        countryCode,
        phoneNumber

    })


   return res.status(200).json({
        success:true,
        token:generateToken(admin._id as unknown as string,"admin"),

    })



    }
    catch{
      return  res.status(500).json({
            success:false,
            error:"There was an error in creating the admin"
        })
    }



    



})


router.post("/admin/login",async function (req:Request,res:Response){

    const result=z.safeParse(adminSchema,req.body)


    if(!result.success){

        return res.status(400).json({
            success:false,
            error:z.flattenError(result.error).fieldErrors
        })
    }

   const {username,password,countryCode,phoneNumber}:z.infer<typeof adminSchema>=req.body


   try{


    const admin=await Admin.findOne({phoneNumber,countryCode}) 

    if(!admin){
       return res.status(404).json({
            success:false,
            error:"Admin does not exist"
        })
    }

    console.log(admin.password!)

    const match=await  comparePassword(password,admin.password!)

    if(!match){
     return  res.status(400).json({
         success: false,
         error: `Invalid credentials`
       });
    }

    return res.status(200).json({
      success: true,
      token: generateToken(admin._id as unknown as string,"admin")
    });





   }catch{
    res.status(500).json({
        success:false,
        error:"There was an error in creating the admin"
    })
   }





})

router.get("/me",async function(req: AuthRequest, res: Response) {
  // req.user.id comes from the 'protect' middleware
  const user = await User.findById(req.user!.id); 
  // OR
  // const driver = await Driver.findById(req.user!.id);

  if (!user) {
    return res.status(404).json({ success:false, error: "User not found" });
  }

  res.json(user);
});

export default router;