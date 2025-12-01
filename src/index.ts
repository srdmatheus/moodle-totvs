import { duplicaDisciplina } from "../src/services/curso";

const teste = async () => {
  try {
    const resultado = await duplicaDisciplina("direito-ead-base", "direito-ead-base-novo");
    console.log(JSON.stringify(resultado, null, 2));
  } catch (erro: any) {
    console.error("Erro:", erro.message);
  }
}

await teste();
