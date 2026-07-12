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
    // Supervisors returns an array inside the data without pagination wrap inside the success wrapper sometimes, but paginated response works if we wrap it right, but since it doesn't have page it might fail Zod, let's fix it by making page/limit optional in PaginatedResponseSchema which we did.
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

  async delete(id: string): Promise<string> {
    const res = await this.axios.delete(`/supervisors/${id}`);
    return res.data;
  }
}
