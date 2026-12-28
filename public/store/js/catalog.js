(() => {
  "use strict";

  const media = new URL("../../media/products/empaques/", document.currentScript.src);
  const unitCents = 125;
  const products = Object.freeze([
    {
      id: "chochos-dulces-crocantes",
      slug: "dulce",
      name: "Dulce crocante",
      netWeight: "30 g",
      description: "Chochos deshidratados con una cobertura dulce y crocante.",
      unitCents,
    },
    {
      id: "sal-limon",
      slug: "sal-limon",
      name: "Sal y limón",
      netWeight: "30 g",
      description: "Chochos deshidratados con sal y el toque cítrico del limón.",
      unitCents,
    },
    {
      id: "limon-aji",
      slug: "limon-aji",
      name: "Sal, limón y ají",
      netWeight: "30 g",
      description: "Chochos deshidratados con sal, limón y un toque de ají.",
      unitCents,
    },
    {
      id: "chocolate",
      slug: "chocolate",
      name: "Chocolate 50 % cacao",
      netWeight: "25 g",
      description: "Chochos recubiertos de chocolate con 50 % de cacao.",
      unitCents,
    },
  ].map(Object.freeze));
  const formatter = new Intl.NumberFormat("es-EC", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  window.KronchosCatalog = Object.freeze({
    products,
    image(product, width) {
      return new URL(product.slug + "-" + width + ".webp", media).href;
    },
    money(cents) {
      return "$" + formatter.format(cents / 100);
    },
  });
})();
