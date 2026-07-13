import type { Axios } from "axios";
import { z } from "zod";
import { 
  Phase1, Phase1Schema, CreatePhase1Input, CreatePhase1InputSchema,
  Phase2, Phase2Schema, CreatePhase2Input, CreatePhase2InputSchema,
  Phase3, Phase3Schema, CreatePhase3Input, CreatePhase3InputSchema,
  Phase4, Phase4Schema, CreatePhase4Input, CreatePhase4InputSchema
} from "../validators/phase.schema";
import { createApiResponseSchema, PaginatedResponseSchema } from "../validators/api.schema";

class PhaseApi<T extends z.ZodTypeAny, C extends z.ZodTypeAny> {
  constructor(
    private readonly axios: Axios,
    private readonly phase: string,
    private readonly schema: T,
    private readonly createSchema: C
  ) {}

  async getAll(): Promise<z.infer<T>[]> {
    const res = await this.axios.get(`/${this.phase}`);
    const parsed = createApiResponseSchema(PaginatedResponseSchema(this.schema)).parse(
      res.data,
    ) as { data: { items: z.infer<T>[] } };
    return parsed.data.items;
  }

  async getByScholarId(scholarId: string): Promise<z.infer<T>> {
    const res = await this.axios.get(`/${this.phase}/scholar/${scholarId}`);
    return (createApiResponseSchema(this.schema).parse(res.data) as {
      data: z.infer<T>;
    }).data;
  }

  async create(data: z.infer<C>): Promise<z.infer<T>> {
    this.createSchema.parse(data);
    const res = await this.axios.post(`/${this.phase}`, data);
    return (createApiResponseSchema(this.schema).parse(res.data) as { data: z.infer<T> }).data;
  }

  async update(id: string, data: Partial<z.infer<C>>): Promise<z.infer<T>> {
    const res = await this.axios.put(`/${this.phase}/${id}`, data);
    return (createApiResponseSchema(this.schema).parse(res.data) as { data: z.infer<T> }).data;
  }
}

class Phase3Api {
  constructor(
    private readonly axios: Axios,
    private readonly phase: string,
    private readonly schema: typeof Phase3Schema,
    private readonly createSchema: typeof CreatePhase3InputSchema
  ) {}

  async getAll(): Promise<Phase3[]> {
    const res = await this.axios.get(`/${this.phase}`);
    const parsed = createApiResponseSchema(PaginatedResponseSchema(this.schema)).parse(
      res.data,
    ) as { data: { items: Phase3[] } };
    return parsed.data.items;
  }

  async getByScholarId(scholarId: string): Promise<Phase3[]> {
    const res = await this.axios.get(`/${this.phase}/scholar/${scholarId}`);
    return (createApiResponseSchema(z.array(this.schema)).parse(res.data) as {
      data: Phase3[];
    }).data;
  }

  async create(data: CreatePhase3Input): Promise<Phase3> {
    this.createSchema.parse(data);
    const res = await this.axios.post(`/${this.phase}`, data);
    return (createApiResponseSchema(this.schema).parse(res.data) as { data: Phase3 }).data;
  }

  async update(id: string, data: Partial<CreatePhase3Input>): Promise<Phase3> {
    const res = await this.axios.put(`/${this.phase}/${id}`, data);
    return (createApiResponseSchema(this.schema).parse(res.data) as { data: Phase3 }).data;
  }
}

export class Phases {
  phase1: PhaseApi<typeof Phase1Schema, typeof CreatePhase1InputSchema>;
  phase2: PhaseApi<typeof Phase2Schema, typeof CreatePhase2InputSchema>;
  phase3: Phase3Api;
  phase4: PhaseApi<typeof Phase4Schema, typeof CreatePhase4InputSchema>;

  constructor(axios: Axios) {
    this.phase1 = new PhaseApi(axios, "phase1", Phase1Schema, CreatePhase1InputSchema);
    this.phase2 = new PhaseApi(axios, "phase2", Phase2Schema, CreatePhase2InputSchema);
    this.phase3 = new Phase3Api(axios, "phase3", Phase3Schema, CreatePhase3InputSchema);
    this.phase4 = new PhaseApi(axios, "phase4", Phase4Schema, CreatePhase4InputSchema);
  }
}
