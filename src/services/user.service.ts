import User from '@/models/User';

export class UserService {
  static async getUserById(userId: string) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User account not found.');
    }
    return user;
  }

  static async verifyUser(userId: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { isVerified: true },
      { new: true }
    ).select('-password');
    if (!user) {
      throw new Error('User account not found.');
    }
    return user;
  }
}
