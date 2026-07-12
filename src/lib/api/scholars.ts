import type { Axios } from "axios";
import { 
  Student, 
  StudentSchema, 
  CreateScholarInput, 
  CreateScholarInputSchema, 
  UpdateScholarInput, 
  UpdateScholarInputSchema 
} from "../validators/student.schema";
import { createApiResponseSchema, PaginatedResponseSchema } from "../validators/api.schema";

export class Scholars {
  constructor(private readonly axios: Axios) {}

  async getAll(params?: { page?: number; limit?: number }) {
    const res = await this.axios.get("/scholars", { params });
    return createApiResponseSchema(PaginatedResponseSchema(StudentSchema)).parse(res.data).data;
  }

  async getById(id: string): Promise<Student> {
    const res = await this.axios.get(`/scholars/${id}`);
    return createApiResponseSchema(StudentSchema).parse(res.data).data;
  }

  async getBySupervisorId(supervisorId: string) {
    const res = await this.axios.get(`/scholars/supervisor/${supervisorId}`);
    return createApiResponseSchema(PaginatedResponseSchema(StudentSchema)).parse(res.data).data;
  }

  async create(data: CreateScholarInput): Promise<Student> {
    CreateScholarInputSchema.parse(data);
    const res = await this.axios.post("/scholars", data);
    return createApiResponseSchema(StudentSchema).parse(res.data).data;
  }

  async update(id: string, data: UpdateScholarInput): Promise<Student> {
    UpdateScholarInputSchema.parse(data);
    const res = await this.axios.put(`/scholars/${id}`, data);
    return createApiResponseSchema(StudentSchema).parse(res.data).data;
  }

  async delete(id: string): Promise<string> {
    const res = await this.axios.delete(`/scholars/${id}`);
    return res.data;
  }
}
