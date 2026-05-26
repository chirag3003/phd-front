import type { Axios } from "axios";
import { 
  LoginInput, 
  LoginInputSchema, 
  RegisterInput, 
  RegisterInputSchema, 
  User, 
  UserSchema 
} from "../validators/auth.schema";
import { createApiResponseSchema } from "../validators/api.schema";

export class Auth {
  constructor(private readonly axios: Axios) {}

  async login(data: LoginInput): Promise<User> {
    LoginInputSchema.parse(data);
    const res = await this.axios.post("/users/login", data);
    return createApiResponseSchema(UserSchema).parse(res.data).data;
  }

  async register(data: RegisterInput): Promise<User> {
    RegisterInputSchema.parse(data);
    const res = await this.axios.post("/users/register", data);
    return createApiResponseSchema(UserSchema).parse(res.data).data;
  }

  async me(): Promise<User> {
    const res = await this.axios.get("/users/me");
    return createApiResponseSchema(UserSchema).parse(res.data).data;
  }
}
