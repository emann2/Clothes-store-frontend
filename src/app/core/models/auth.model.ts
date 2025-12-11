//ال interface ده كأنى عملت تايب
export interface LoginData {
  email : string;
  password : string;
}

export interface ILoginRes{
  status : string,
  token : string ,
  data: any
}

export interface ISignUpData {
  username: string;
  email: string;
  password: string;
  rePassword: string;
  address: string;
  phoneNumber: string;
  role:string
}

export interface iTokenDecode {
  id : string,
  username : string,
  role : 'admin' | 'user',
  iat : number,
  exp : number

}

//{id:user._id,role:user.role,name:user.name}
//iat -> initiate at
