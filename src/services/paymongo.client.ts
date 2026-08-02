import Paymongo from "paymongo-node";
import { env } from "../config/env";

let client: ReturnType<typeof Paymongo> | null = null;

export function getPaymongoClient(): ReturnType<typeof Paymongo> {
  if (!client) {
    client = Paymongo(env.paymongoSecretKey);
  }
  return client;
}
