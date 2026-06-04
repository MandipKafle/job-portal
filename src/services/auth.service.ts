import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '@/models/User';
import { registerSchema, loginSchema } from '@/lib/validation';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-123';

export interface UserJWTPayload {
  userId: string;
  email: string;
  role: string;
}

export class AuthService {
  static async register(inputData: any) {
    const parsed = registerSchema.parse(inputData);

    const existingUser = await User.findOne({ email: parsed.email });
    if (existingUser) {
      throw new Error('A user with this email address already exists.');
    }

    const hashedPassword = await bcrypt.hash(parsed.password, 10);

    const userFields: any = {
      name: parsed.name,
      email: parsed.email.toLowerCase(),
      password: hashedPassword,
      role: parsed.role,
      isVerified: parsed.role === 'admin' ? true : false, // Auto verify admin, others false
    };

    if (parsed.role === 'recruiter') {
      userFields.recruiterProfile = {
        companyName: parsed.companyName || 'Not Specified',
      };
    } else if (parsed.role === 'candidate') {
      userFields.candidateProfile = {
        skills: [],
        experience: [],
        education: [],
      };
    }

    const newUser = await User.create(userFields);

    // Remove password from returned object
    const userJson = newUser.toJSON();
    delete userJson.password;

    return userJson;
  }

  static async login(inputData: any) {
    const parsed = loginSchema.parse(inputData);

    const user = await User.findOne({ email: parsed.email });
    if (!user) {
      throw new Error('Invalid email or password credentials.');
    }

    const isMatch = await bcrypt.compare(parsed.password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password credentials.');
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      } as UserJWTPayload,
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userJson = user.toJSON();
    delete userJson.password;

    return {
      token,
      user: userJson,
    };
  }

  static verifyToken(token: string): UserJWTPayload {
    try {
      return jwt.verify(token, JWT_SECRET) as UserJWTPayload;
    } catch {
      throw new Error('Invalid or expired authentication session.');
    }
  }
}
