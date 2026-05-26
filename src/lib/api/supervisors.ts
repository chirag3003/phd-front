import type { Axios } from "axios";
import { 
  type Supervisor, 
  SupervisorSchema, 
  type CreateSupervisorInput, 
  CreateSupervisorInputSchema, 
  type UpdateSupervisorInput, 
  UpdateSupervisorInputSchema 
} from "../validators/supervisor.schema";
import { createApiResponseSchema, PaginatedResponseSchema } from "../validators/api.schema";

export class Supervisors {
  constructor(private readonly axios: Axios) {}

  async getAll(params?: { page?: number; limit?: number }) {
    const res = await this.axios.get("/supervisors", { params });
    return createApiResponseSchema(PaginatedResponseSchema(SupervisorSchema)).parse(res.data).data;
  }

  async getById(id: string): Promise<Supervisor> {
    const res = await this.axios.get(`/supervisors/${id}`);
    return createApiResponseSchema(SupervisorSchema).parse(res.data).data;
  }

  async create(data: CreateSupervisorInput): Promise<Supervisor> {
    CreateSupervisorInputSchema.parse(data);
    const res = await this.axios.post("/supervisors", data);
    return createApiResponseSchema(SupervisorSchema).parse(res.data).data;
  }

  async update(id: string, data: UpdateSupervisorInput): Promise<Supervisor> {
    UpdateSupervisorInputSchema.parse(data);
    const res = await this.axios.put(`/supervisors/${id}`, data);
    return createApiResponseSchema(SupervisorSchema).parse(res.data).data;
  }

  async delete(id: string): Promise<Supervisor> {
    const res = await this.axios.delete(`/supervisors/${id}`);
    return createApiResponseSchema(SupervisorSchema).parse(res.data).data;
  }
}
