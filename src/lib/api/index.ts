import axios, { type Axios } from "axios";
import { Scholars } from "./scholars";
import { Supervisors } from "./supervisors";
import { Phases } from "./phases";
import { Uploads } from "./uploads";

class Api {
  private readonly _axios: Axios;
  scholars: Scholars;
  supervisors: Supervisors;
  phases: Phases;
  uploads: Uploads;

  constructor() {
    this._axios = this.createAxios();
    this.scholars = new Scholars(this._axios);
    this.supervisors = new Supervisors(this._axios);
    this.phases = new Phases(this._axios);
    this.uploads = new Uploads(this._axios);
  }

  private createAxios() {
    return axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
    });
  }

  getAxios() {
    return this._axios;
  }
}

const api = new Api();
export default api;
