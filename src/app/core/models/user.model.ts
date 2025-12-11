
export interface IUser {
  _id: string;
  username: string;
  email: string;
  phoneNumber: string;
  address: string;
  role: string;
}

export interface IUserResponse {
  status: string;
  message?: string;
  data?: {
    user: IUser;
  };
}

export interface IUsersResponse {
  status: string;
  data?: {
    users: IUser[];
  };
}
