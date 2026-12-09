
const API_NEXO_PREDETERMINADA =
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

export const API_NEXO = (
  process.env.NEXT_PUBLIC_NEXO_API ?? API_NEXO_PREDETERMINADA
).replace(/\/+$/, "");
