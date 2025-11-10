// Serviço para upload e processamento de imagens

export interface ImageUploadResult {
  success: boolean;
  dataUrl?: string;
  error?: string;
  file?: File;
}

export const imageService = {
  // Converter arquivo para base64 data URL
  fileToDataUrl: (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          resolve(e.target.result as string);
        } else {
          reject(new Error('Erro ao ler arquivo'));
        }
      };
      reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
      reader.readAsDataURL(file);
    });
  },

  // Validar e processar imagem
  processImage: async (file: File): Promise<ImageUploadResult> => {
    try {
      // Validar tipo
      if (!file.type.startsWith('image/')) {
        return { success: false, error: 'Arquivo deve ser uma imagem' };
      }

      // Validar tamanho (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        return { success: false, error: 'Imagem muito grande. Máximo: 5MB' };
      }

      // Redimensionar se necessário (max 1920x1920)
      const dataUrl = await imageService.fileToDataUrl(file);
      const optimizedUrl = await imageService.optimizeImage(dataUrl, 1920, 1920, 0.8);

      return {
        success: true,
        dataUrl: optimizedUrl,
        file,
      };
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      return { success: false, error: 'Erro ao processar imagem' };
    }
  },

  // Otimizar imagem (redimensionar e comprimir)
  optimizeImage: (
    dataUrl: string,
    maxWidth: number,
    maxHeight: number,
    quality: number = 0.8
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calcular novas dimensões mantendo proporção
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = width * ratio;
          height = height * ratio;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Erro ao criar contexto do canvas'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(optimizedDataUrl);
      };
      img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      img.src = dataUrl;
    });
  },

  // Selecionar imagem do dispositivo
  selectImage: (): Promise<ImageUploadResult> => {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) {
          resolve({ success: false, error: 'Nenhuma imagem selecionada' });
          return;
        }
        const result = await imageService.processImage(file);
        resolve(result);
      };
      input.click();
    });
  },

  // Capturar foto da câmera
  captureFromCamera: (): Promise<ImageUploadResult> => {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment'; // Câmera traseira
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) {
          resolve({ success: false, error: 'Nenhuma foto capturada' });
          return;
        }
        const result = await imageService.processImage(file);
        resolve(result);
      };
      input.click();
    });
  },
};

