export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileActionResult {
  success: boolean;
  error?: string;
  profile?: UserProfile;
}
