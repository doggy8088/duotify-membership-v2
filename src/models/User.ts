export interface User {
  id: number;
  nationalId: string;
  name: string;
  email: string;
  passwordHash: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRegistrationInput {
  nationalId: string;
  name: string;
  email: string;
  password: string;
}

export interface UserLoginInput {
  nationalId: string;
  password: string;
}

export interface UserDTO {
  id: number;
  nationalId: string;
  name: string;
  email: string;
  isVerified: boolean;
  createdAt: Date;
}

export const toUserDTO = (user: User): UserDTO => {
  return {
    id: user.id,
    nationalId: user.nationalId,
    name: user.name,
    email: user.email,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
};
