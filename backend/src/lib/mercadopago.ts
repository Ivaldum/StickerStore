import { MercadoPagoConfig } from "mercadopago";

if (!process.env.MP_ACCESS_TOKEN) {
  console.warn("⚠️  MP_ACCESS_TOKEN no configurado — los pagos no funcionarán");
}

export const mp = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN ?? "",
});
