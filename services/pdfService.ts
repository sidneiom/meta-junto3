// Serviço para geração de PDF usando jsPDF

import { Goal, User } from '../types';

// Função para gerar PDF (vamos usar uma biblioteca ou criar manualmente)
export const pdfService = {
  // Gerar PDF da meta
  generateGoalPDF: async (goal: Goal, users: User[]): Promise<Blob | null> => {
    try {
      // Verificar se jsPDF está disponível (será carregado via CDN)
      if (typeof window === 'undefined' || !(window as any).jspdf) {
        // Fallback: criar PDF simples usando HTML
        return pdfService.generateSimplePDF(goal, users);
      }

      const { jsPDF } = (window as any).jspdf;
      const doc = new jsPDF();

      // Título
      doc.setFontSize(20);
      doc.text('Meta Junto - Relatório de Meta', 20, 20);
      doc.setFontSize(16);
      doc.text(goal.name, 20, 35);

      // Informações da meta
      let y = 50;
      doc.setFontSize(12);
      doc.text(`Tipo: ${goal.type}`, 20, y);
      y += 10;
      doc.text(`Frequência: ${goal.frequency}`, 20, y);
      y += 10;
      doc.text(`Progresso: ${goal.checkIns.length}/${goal.target}`, 20, y);
      y += 10;
      doc.text(`Status: ${goal.archived ? 'Arquivada' : 'Ativa'}`, 20, y);
      y += 15;

      // Membros
      if (goal.members.length > 0) {
        doc.setFontSize(14);
        doc.text('Membros:', 20, y);
        y += 10;
        doc.setFontSize(10);
        goal.members.forEach(memberId => {
          const member = users.find(u => u.id === memberId);
          if (member) {
            doc.text(`• ${member.name} (${member.email})`, 25, y);
            y += 7;
          }
        });
        y += 5;
      }

      // Check-ins
      if (goal.checkIns.length > 0) {
        doc.setFontSize(14);
        doc.text('Check-ins Realizados:', 20, y);
        y += 10;
        doc.setFontSize(10);

        goal.checkIns.forEach((checkIn, index) => {
          if (y > 270) {
            doc.addPage();
            y = 20;
          }

          const member = users.find(u => u.id === checkIn.userId);
          const date = new Date(checkIn.timestamp).toLocaleString('pt-BR');
          doc.text(`${index + 1}. ${member?.name || 'Desconhecido'} - ${date}`, 25, y);
          y += 7;
          if (checkIn.message) {
            doc.text(`   "${checkIn.message}"`, 30, y);
            y += 7;
          }
        });
      }

      // Itens/Tarefas
      if (goal.items && goal.items.length > 0) {
        if (y > 250) {
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(14);
        doc.text('Itens/Tarefas:', 20, y);
        y += 10;
        doc.setFontSize(10);
        goal.items.forEach(item => {
          if (y > 270) {
            doc.addPage();
            y = 20;
          }
          const chosenByNames = item.chosenBy
            ?.map(userId => users.find(u => u.id === userId)?.name)
            .filter(Boolean)
            .join(', ') || 'Ninguém';
          doc.text(`• ${item.name} (${chosenByNames})`, 25, y);
          y += 7;
        });
      }

      // Rodapé
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Gerado em ${new Date().toLocaleString('pt-BR')} - Página ${i} de ${pageCount}`,
          20,
          285
        );
      }

      // Gerar blob
      const blob = doc.output('blob');
      return blob;
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      return pdfService.generateSimplePDF(goal, users);
    }
  },

  // PDF simples como fallback
  generateSimplePDF: async (goal: Goal, users: User[]): Promise<Blob | null> => {
    try {
      // Criar conteúdo HTML
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>${goal.name} - Meta Junto</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #4f46e5; }
              h2 { color: #6366f1; margin-top: 20px; }
              .info { margin: 10px 0; }
              .check-in { margin: 5px 0; padding: 5px; background: #f0f0f0; }
            </style>
          </head>
          <body>
            <h1>${goal.name}</h1>
            <div class="info"><strong>Tipo:</strong> ${goal.type}</div>
            <div class="info"><strong>Frequência:</strong> ${goal.frequency}</div>
            <div class="info"><strong>Progresso:</strong> ${goal.checkIns.length}/${goal.target}</div>
            <h2>Membros</h2>
            <ul>
              ${goal.members.map(mId => {
                const member = users.find(u => u.id === mId);
                return `<li>${member?.name || 'Desconhecido'} (${member?.email || ''})</li>`;
              }).join('')}
            </ul>
            <h2>Check-ins</h2>
            ${goal.checkIns.map(ci => {
              const member = users.find(u => u.id === ci.userId);
              const date = new Date(ci.timestamp).toLocaleString('pt-BR');
              return `<div class="check-in">
                <strong>${member?.name || 'Desconhecido'}</strong> - ${date}<br>
                ${ci.message || ''}
              </div>`;
            }).join('')}
            ${goal.items && goal.items.length > 0 ? `
              <h2>Itens/Tarefas</h2>
              <ul>
                ${goal.items.map(item => {
                  const chosenByNames = item.chosenBy
                    ?.map(userId => users.find(u => u.id === userId)?.name)
                    .filter(Boolean)
                    .join(', ') || 'Ninguém';
                  return `<li>${item.name} (${chosenByNames})</li>`;
                }).join('')}
              </ul>
            ` : ''}
          </body>
        </html>
      `;

      // Criar blob HTML (pode ser aberto e impresso como PDF)
      const blob = new Blob([htmlContent], { type: 'text/html' });
      return blob;
    } catch (error) {
      console.error('Erro ao gerar PDF simples:', error);
      return null;
    }
  },

  // Download do PDF
  downloadPDF: async (goal: Goal, users: User[], filename?: string): Promise<boolean> => {
    try {
      const blob = await pdfService.generateGoalPDF(goal, users);
      if (!blob) {
        alert('Erro ao gerar PDF');
        return false;
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `${goal.name.replace(/[^a-z0-9]/gi, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error('Erro ao fazer download do PDF:', error);
      alert('Erro ao fazer download do PDF');
      return false;
    }
  },
};

