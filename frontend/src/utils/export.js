import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format, getDaysInMonth } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Exporter le planning vers Excel avec style
 */
export const exporterVersExcel = async (planning, affectations, nomFichier) => {
  try {
    // Utiliser ExcelJS si disponible, sinon fallback sur XLSX
    const ExcelJS = await import('exceljs').catch(() => null);
    
    if (ExcelJS) {
      await exporterAvecExcelJS(planning, affectations, nomFichier, ExcelJS.default);
    } else {
      exporterAvecXLSX(planning, affectations, nomFichier);
    }
  } catch (erreur) {
    console.error('Erreur lors de l\'export Excel:', erreur);
    // Fallback sur XLSX si ExcelJS échoue
    exporterAvecXLSX(planning, affectations, nomFichier);
  }
};

/**
 * Export avec ExcelJS (stylé)
 */
const exporterAvecExcelJS = async (planning, affectations, nomFichier, ExcelJS) => {
  const mois = planning.mois;
  const annee = planning.annee;
  const nombreJours = getDaysInMonth(new Date(annee, mois - 1));

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Planning');

  // Styles
  const styleTitre = {
    font: { name: 'Arial', size: 18, bold: true, color: { argb: 'FFFFFFFF' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0EA5E9' } }, // Bleu ciel
    alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
    border: {
      top: { style: 'thin', color: { argb: 'FF0EA5E9' } },
      bottom: { style: 'thin', color: { argb: 'FF0EA5E9' } },
      left: { style: 'thin', color: { argb: 'FF0EA5E9' } },
      right: { style: 'thin', color: { argb: 'FF0EA5E9' } }
    }
  };

  const styleEnTete = {
    font: { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } }, // Bleu foncé
    alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
    border: {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    }
  };

  const styleCellule = {
    font: { name: 'Arial', size: 10 },
    alignment: { horizontal: 'left', vertical: 'top', wrapText: true },
    border: {
      top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
    }
  };

  const styleJour = {
    font: { name: 'Arial', size: 10, bold: true },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F4F6' } }, // Gris clair
    alignment: { horizontal: 'center', vertical: 'middle' },
    border: {
      top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
    }
  };

  const styleLegende = {
    font: { name: 'Arial', size: 10, bold: true },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF7ED' } }, // Orange clair
    alignment: { horizontal: 'left', vertical: 'middle' }
  };

  // Titre
  const ligneTitre = worksheet.addRow([`Planning ${format(new Date(annee, mois - 1), 'MMMM yyyy', { locale: fr })}`, '', '', '']);
  worksheet.mergeCells(1, 1, 1, 4);
  ligneTitre.getCell(1).style = styleTitre;
  ligneTitre.height = 30;

  // Ligne vide
  worksheet.addRow([]);

  // En-têtes du tableau
  const ligneEnTete = worksheet.addRow(['Jour', 'Matin (06h-12h30)', 'Après-midi (12h30-18h30)', 'Nuit (18h30-06h)']);
  ligneEnTete.eachCell((cell, colNumber) => {
    cell.style = styleEnTete;
  });
  ligneEnTete.height = 25;

  // Données pour chaque jour
  for (let jour = 1; jour <= nombreJours; jour++) {
    const dateService = format(new Date(annee, mois - 1, jour), 'yyyy-MM-dd');
    const dateServiceNormalisee = dateService.split('T')[0];
    const jourFormate = format(new Date(annee, mois - 1, jour), 'd EEE', { locale: fr });

    const affectationsMatin = affectations.filter(
      aff => {
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateServiceNormalisee && aff.quart === 'matin';
      }
    );
    const affectationsApresMidi = affectations.filter(
      aff => {
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateServiceNormalisee && aff.quart === 'apres_midi';
      }
    );
    const affectationsNuit = affectations.filter(
      aff => {
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateServiceNormalisee && aff.quart === 'nuit';
      }
    );

    const formaterAffectations = (affs) => {
      if (affs.length === 0) return '-';
      return affs.map(a => {
        const couleur = a.modifie_manuellement ? ' (modifié)' : '';
        return `${a.position} - ${a.nom} ${a.prenom}${couleur}`;
      }).join('\n');
    };

    const ligne = worksheet.addRow([
      jourFormate,
      formaterAffectations(affectationsMatin),
      formaterAffectations(affectationsApresMidi),
      formaterAffectations(affectationsNuit)
    ]);

    // Style pour la colonne jour
    ligne.getCell(1).style = styleJour;
    
    // Style pour les colonnes d'affectations
    [2, 3, 4].forEach(colNum => {
      const cell = ligne.getCell(colNum);
      cell.style = styleCellule;
      
      // Colorier selon la position si nécessaire
      const texte = cell.value?.toString() || '';
      if (texte.includes('T -')) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } }; // Bleu clair
      } else if (texte.includes('R -')) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } }; // Vert clair
      } else if (texte.includes('I -')) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE9D5FF' } }; // Violet clair
      }
    });

    ligne.height = Math.max(20, (Math.max(affectationsMatin.length, affectationsApresMidi.length, affectationsNuit.length) * 15));
  }

  // Ligne vide
  worksheet.addRow([]);

  // Légende
  const ligneLegendeTitre = worksheet.addRow(['Légende:']);
  ligneLegendeTitre.getCell(1).style = styleLegende;
  worksheet.addRow(['T - Tour de contrôle']);
  worksheet.addRow(['R - Approche (Radar)']);
  worksheet.addRow(['I - En route (Information)']);
  worksheet.addRow(['Note: Les affectations modifiées manuellement sont marquées avec "(modifié)"']);

  // Définir les largeurs de colonnes
  worksheet.getColumn(1).width = 15;
  worksheet.getColumn(2).width = 35;
  worksheet.getColumn(3).width = 35;
  worksheet.getColumn(4).width = 35;

  // Geler la première ligne (titre) et la ligne d'en-tête
  worksheet.views = [{ state: 'frozen', ySplit: 3 }];

  // Télécharger le fichier
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${nomFichier}.xlsx`;
  link.click();
  window.URL.revokeObjectURL(url);
};

/**
 * Export avec XLSX (fallback sans style)
 */
const exporterAvecXLSX = (planning, affectations, nomFichier) => {
  const mois = planning.mois;
  const annee = planning.annee;
  const nombreJours = getDaysInMonth(new Date(annee, mois - 1));

  // Créer les données pour Excel
  const donnees = [];
  
  // En-tête
  donnees.push([
    `Planning ${format(new Date(annee, mois - 1), 'MMMM yyyy', { locale: fr })}`,
    '',
    '',
    ''
  ]);
  donnees.push([]);
  
  // Ligne d'en-tête du tableau
  donnees.push([
    'Jour',
    'Matin (06h-12h30)',
    'Après-midi (12h30-18h30)',
    'Nuit (18h30-06h)'
  ]);

  // Données pour chaque jour
  for (let jour = 1; jour <= nombreJours; jour++) {
    const dateService = format(new Date(annee, mois - 1, jour), 'yyyy-MM-dd');
    const dateServiceNormalisee = dateService.split('T')[0];
    const jourFormate = format(new Date(annee, mois - 1, jour), 'd EEE', { locale: fr });

    const affectationsMatin = affectations.filter(
      aff => {
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateServiceNormalisee && aff.quart === 'matin';
      }
    );
    const affectationsApresMidi = affectations.filter(
      aff => {
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateServiceNormalisee && aff.quart === 'apres_midi';
      }
    );
    const affectationsNuit = affectations.filter(
      aff => {
        const dateAff = aff.date_service ? aff.date_service.split('T')[0] : aff.date_service;
        return dateAff === dateServiceNormalisee && aff.quart === 'nuit';
      }
    );

    const formaterAffectations = (affs) => {
      if (affs.length === 0) return '-';
      return affs.map(a => {
        const couleur = a.modifie_manuellement ? ' (modifié)' : '';
        return `${a.position} - ${a.nom} ${a.prenom}${couleur}`;
      }).join('\n');
    };

    donnees.push([
      jourFormate,
      formaterAffectations(affectationsMatin),
      formaterAffectations(affectationsApresMidi),
      formaterAffectations(affectationsNuit)
    ]);
  }

  // Ajouter la légende
  donnees.push([]);
  donnees.push(['Légende:']);
  donnees.push(['T - Tour de contrôle']);
  donnees.push(['R - Approche (Radar)']);
  donnees.push(['I - En route (Information)']);
  donnees.push(['Note: Les affectations modifiées manuellement sont marquées avec "(modifié)"']);

  // Créer le classeur
  const feuille = XLSX.utils.aoa_to_sheet(donnees);
  
  // Définir les largeurs de colonnes
  feuille['!cols'] = [
    { wch: 15 },
    { wch: 35 },
    { wch: 35 },
    { wch: 35 }
  ];

  const classeur = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(classeur, feuille, 'Planning');

  // Télécharger le fichier
  XLSX.writeFile(classeur, `${nomFichier}.xlsx`);
};

/**
 * Exporter le planning vers PDF
 */
export const exporterVersPDF = (planning, affectations, nomFichier) => {
  const mois = planning.mois;
  const annee = planning.annee;
  const nombreJours = getDaysInMonth(new Date(annee, mois - 1));

  // Créer le document PDF
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // En-tête
  doc.setFontSize(20);
  doc.setTextColor(14, 165, 233); // Bleu ciel
  doc.text(
    `Planning ${format(new Date(annee, mois - 1), 'MMMM yyyy', { locale: fr })}`,
    doc.internal.pageSize.getWidth() / 2,
    15,
    { align: 'center' }
  );

  // Préparer les données du tableau
  const lignesTableau = [];
  
  for (let jour = 1; jour <= nombreJours; jour++) {
    const dateService = format(new Date(annee, mois - 1, jour), 'yyyy-MM-dd');
    const jourFormate = format(new Date(annee, mois - 1, jour), 'd EEE', { locale: fr });

    const affectationsMatin = affectations.filter(
      aff => aff.date_service === dateService && aff.quart === 'matin'
    );
    const affectationsApresMidi = affectations.filter(
      aff => aff.date_service === dateService && aff.quart === 'apres_midi'
    );
    const affectationsNuit = affectations.filter(
      aff => aff.date_service === dateService && aff.quart === 'nuit'
    );

    const formaterAffectations = (affs) => {
      return affs.map(a => `${a.position} - ${a.nom}`).join('\n');
    };

    lignesTableau.push([
      jourFormate,
      formaterAffectations(affectationsMatin),
      formaterAffectations(affectationsApresMidi),
      formaterAffectations(affectationsNuit)
    ]);
  }

  // Créer le tableau
  doc.autoTable({
    startY: 25,
    head: [['Jour', 'Matin (06h-12h30)', 'Après-midi (12h30-18h30)', 'Nuit (18h30-06h)']],
    body: lignesTableau,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [14, 165, 233], // Bleu ciel
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [240, 249, 255], // Bleu ciel très clair
    },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 70 },
      2: { cellWidth: 70 },
      3: { cellWidth: 70 },
    },
  });

  // Ajouter la légende
  const finalY = doc.previousAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text('Légende:', 14, finalY);
  doc.setFontSize(8);
  doc.text('T - Tour de contrôle  |  R - Approche (Radar)  |  I - En route (Information)', 14, finalY + 5);

  // Télécharger le PDF
  doc.save(`${nomFichier}.pdf`);
};

