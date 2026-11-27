(() => {
  "use strict";

  const product = Object.freeze({
    id: "chochos-dulces-crocantes",
    name: "Chochos dulces crocantes",
    flavor: "Dulce",
    netWeight: "30 g",
    unitCents: 125,
    currency: "USD",
  });
  const upcoming = Object.freeze([
    "Sal y limón",
    "Sal, limón y ají",
    "Chocolate 50 % cacao",
  ]);
  const formatter = new Intl.NumberFormat("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  window.KronchosCatalog = Object.freeze({
    product,
    upcoming,
    money(cents) {
      return "$" + formatter.format(cents / 100);
    },
  });
})();
