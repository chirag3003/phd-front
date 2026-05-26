import axios, { type Axios } from "axios";
import { Auth } from "./auth";
import { Scholars } from "./scholars";
import { Supervisors } from "./supervisors";
import { Phases } from "./phases";

class Api {
  private readonly _axios: Axios;
  auth: Auth;
  scholars: Scholars;
  supervisors: Supervisors;
  phases: Phases;

  constructor() {
    this._axios = this.createAxios();
    this.auth = new Auth(this._axios);
    this.scholars = new Scholars(this._axios);
    this.supervisors = new Supervisors(this._axios);
    this.phases = new Phases(this._axios);
  }

  private createAxios() {
    const ax = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
    });

    ax.interceptors.request.use((config) => {
      if (typeof window === "undefined") {
        return config;
      }
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["authorization"] = `${token}`;
      }
      return config;
    });

    return ax;
  }

  getAxios() {
    return this._axios;
  }
}

const api = new Api();
export default api;