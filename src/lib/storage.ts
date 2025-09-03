// Caminho absoluto do worker do pdf.js no public
const workerSrc = '/pdf.worker.min.js';
// Função para extrair texto de PDF do currículo
export const extractPdfText = async (resumePath: string): Promise<string> => {
  try {
    const { data, error } = await supabase.storage
      .from('resumes')
      .download(resumePath);
    if (error || !data) {
      console.error('Erro ao baixar PDF do Supabase:', error);
      throw error;
    }
    // Converter Blob para ArrayBuffer
    let arrayBuffer;
    if (data instanceof Blob) {
      arrayBuffer = await data.arrayBuffer();
    } else {
      arrayBuffer = data;
    }
    // Usar pdf.js para extrair texto do ArrayBuffer
    try {
      console.log('Tentando importar pdfjs-dist/build/pdf...');
      // @ts-expect-error import dinâmico do pdfjs-dist
      const pdfjsLib = await import('pdfjs-dist/build/pdf');
      console.log('pdfjsLib importado:', pdfjsLib);
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
      console.log('workerSrc configurado:', workerSrc);
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      console.log('loadingTask:', loadingTask);
      try {
        // Adiciona timeout para evitar travamento infinito
        const pdf = await Promise.race([
          loadingTask.promise,
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout ao carregar PDF/worker')), 10000))
        ]);
        console.log('PDF carregado:', pdf);
        let text = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((item: any) => item.str).join(' ');
        }
        console.log('Texto extraído do PDF:', text);
        return text;
      } catch (pdfLoadErr) {
        console.error('Erro ao carregar PDF ou worker:', pdfLoadErr);
        return '';
      }
    } catch (pdfErr) {
      console.error('Erro ao importar ou processar PDF:', pdfErr);
      return '';
    }
  } catch (err) {
    console.error('Erro geral na extração do PDF:', err);
    return '';
  }
};
import { supabase } from '@/integrations/supabase/client';

export const getResumeUrl = (resumePath: string): string => {
  const { data } = supabase.storage
    .from('resumes')
    .getPublicUrl(resumePath);
  
  return data.publicUrl;
};

export const downloadResume = async (resumePath: string): Promise<void> => {
  try {
    const { data, error } = await supabase.storage
      .from('resumes')
      .download(resumePath);

    if (error) {
      throw error;
    }

    // Create a download link
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = resumePath.split('/').pop() || 'resume';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading resume:', error);
    throw error;
  }
};