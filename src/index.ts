import { duplicaDisciplina } from "../src/services/curso";
import { TOKEN } from "./config";

// const teste = async () => {
//   try {
//     const resultado = await duplicaDisciplina("direito-ead-base", "direito-ead-base-novo");
//     console.log(JSON.stringify(resultado, null, 2));
//   } catch (erro: any) {
//     console.error("Erro:", erro.message);
//   }
// }

// const getShortnamesByCategory = async (categoryId) => {
//   const baseUrl = 'https://ava.cesmig.com.br/webservice/rest/server.php';
  
//   const params = new URLSearchParams({
//     wstoken: TOKEN,
//     wsfunction: 'core_course_get_courses_by_field',
//     field: 'category',
//     value: categoryId,
//     moodlewsrestformat: 'json'
//   });

//   try {
//     const response = await fetch(`${baseUrl}?${params.toString()}`);
//     const data = await response.json();

//     if (data.courses) {
//       // Extrai apenas o shortname de cada curso
//       const shortnames = data.courses.map(course => course.shortname);
//       return shortnames;
//     }
    
//     return [];
//   } catch (error) {
//     console.error("Erro ao buscar cursos:", error);
//   }
// };

// // Uso:
// getShortnamesByCategory(2).then(ids => console.log(ids));

interface MoodleCategory {
  id: number;
  name: string;
  // adicione outros campos se necessário
}
  
const getShortnamesByCategoryName = async (categoryName: string) => {
  const baseUrl = 'https://ava.cesmig.com.br/webservice/rest/server.php';
  const token = TOKEN;

  try {
    const catParams = new URLSearchParams({
      wstoken: token,
      wsfunction: 'core_course_get_categories',
      'criteria[0][key]': 'name',
      'criteria[0][value]': categoryName,
      moodlewsrestformat: 'json'
    });

    const catResponse = await fetch(`${baseUrl}?${catParams.toString()}`);
    const categories = await catResponse.json() as MoodleCategory[] | { exception: string; message: string };

    // DEBUG: Veja o que o Moodle realmente retornou
    console.log("Resposta do Moodle:", categories);

    // Verifica se houve erro no Web Service (ex: token inválido)
    if ('exception' in categories) {
      throw new Error(`Erro Moodle: ${categories.message}`);
    }

    // Verifica se o array está vazio
    if (!Array.isArray(categories) || categories.length === 0) {
      console.warn(`Nenhuma categoria encontrada com o nome: "${categoryName}"`);
      return [];
    }

    const categoryId = categories[0].id;

    const courseParams = new URLSearchParams({
      wstoken: token,
      wsfunction: 'core_course_get_courses_by_field',
      field: 'category',
      value: categoryId.toString(),
      moodlewsrestformat: 'json'
    });

    const courseResponse = await fetch(`${baseUrl}?${courseParams.toString()}`);
    const courseData = await courseResponse.json();

    if (courseData.courses) {
      return courseData.courses.map((c: any) => c.shortname);
    }
    
    return [];

  } catch (error) {
    console.error("Erro na integração:", error);
    return [];
  }
};

getShortnamesByCategoryName("Processos Gerenciais").then(ids => console.log(ids));