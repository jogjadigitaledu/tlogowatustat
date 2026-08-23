export const APP_SCRIPT_CODE = `/**
 * ==============================================================================
 * GOOGLE APPS SCRIPT DATABASE ENGINE & DRIVE STORAGE MANAGER
 * Desa Tlogowatu - System Database & Media Vault
 * ==============================================================================
 * Petunjuk Penggunaan:
 * 1. Buka Google Spreadsheet Anda (atau buat Spreadsheet baru).
 * 2. Klik menu "Ekstensi" -> "Apps Script".
 * 3. Hapus semua kode default, lalu PASTE (Tempel) seluruh kode di bawah ini.
 * 4. Klik tombol "Simpan" (ikon disket).
 * 5. Klik "Terapkan" (Deploy) -> "Terapkan sebagai Aplikasi Web" (New Deployment).
 * 6. Pilih "Jalankan sebagai: Saya (me)" dan "Siapa yang memiliki akses: Siapa saja (Anyone)".
 * 7. Klik "Terapkan", izinkan akses Google, lalu SALIN URL Aplikasi Web yang diberikan (berakhiran /exec).
 * 8. Tempelkan URL tersebut ke dalam Menu Integrasi Database di Website Desa Tlogowatu!
 * ==============================================================================
 */

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'test';
  
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    initSpreadsheetStructure(ss);
    
    if (action === 'test') {
      return createJsonResponse({
        success: true,
        message: 'Koneksi Berhasil! Google Apps Script & Google Sheets terhubung sempurna.',
        spreadsheetName: ss.getName()
      });
    }
    
    if (action === 'getAllData') {
      var dataPetani = getSheetData(ss, 'Data_Petani');
      var dataPeternak = getSheetData(ss, 'Data_Peternak');
      
      // Combine petani & peternak into a unified list for frontend
      var combinedPetani = dataPetani.concat(dataPeternak);

      var data = {
        petani: combinedPetani,
        dataPetaniOnly: dataPetani,
        dataPeternakOnly: dataPeternak,
        rtData: getSheetData(ss, 'Data_RT'),
        demografiRT: getSheetData(ss, 'Data_Demografi_RT'),
        perangkat: getSheetData(ss, 'Perangkat_Desa'),
        settings: getSettingsData(ss),
        berita: getSheetData(ss, 'Berita_Kegiatan'),
        updatedAt: new Date().toISOString()
      };
      return createJsonResponse({ success: true, data: data, spreadsheetName: ss.getName() });
    }
    
    return createJsonResponse({ success: true, message: 'Apps Script Database Online', spreadsheetName: ss.getName() });
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() });
  }
}

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    initSpreadsheetStructure(ss);
    
    var payload = {};
    if (e && e.postData && e.postData.contents) {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        payload = {};
      }
    }
    
    var action = payload.action || (e && e.parameter ? e.parameter.action : 'test');
    
    if (action === 'test') {
      return createJsonResponse({
        success: true,
        message: 'Koneksi Berhasil! Google Apps Script & Google Sheets terhubung sempurna.',
        spreadsheetName: ss.getName()
      });
    }

    if (action === 'saveAllData') {
      if (payload.data) {
        if (payload.data.petani) {
          var allPetani = payload.data.petani;
          
          // Separate Petani Alpukat & Peternak Sapi into separate sheets
          var petaniList = [];
          var peternakList = [];

          for (var i = 0; i < allPetani.length; i++) {
            var item = allPetani[i];
            if (item.tipe === 'sapi' || item.kategori === 'Peternak Sapi') {
              peternakList.push(item);
            } else if (item.kategori === 'Petani & Peternak') {
              petaniList.push(item);
              peternakList.push(item);
            } else {
              petaniList.push(item);
            }
          }

          saveSheetData(ss, 'Data_Petani', petaniList);
          saveSheetData(ss, 'Data_Peternak', peternakList);
        }

        if (payload.data.rtData) {
          saveSheetData(ss, 'Data_RT', payload.data.rtData);
        }

        // Always automatically re-aggregate Statistik_Komoditas & Data_Demografi_RT from Data_Petani & Data_Peternak
        updateStatistikKomoditasSheet(ss);

        if (payload.data.perangkat) saveSheetData(ss, 'Perangkat_Desa', payload.data.perangkat);
        if (payload.data.settings) saveSettingsData(ss, payload.data.settings);
        if (payload.data.berita) saveSheetData(ss, 'Berita_Kegiatan', payload.data.berita);
      }
      return createJsonResponse({ 
        success: true, 
        message: 'Semua data tersimpan rapi & Statistik Komoditas terintegrasi otomatis dari Data_Petani & Data_Peternak!', 
        spreadsheetName: ss.getName() 
      });
    }
    
    if (action === 'uploadDriveFile') {
      var folderName = 'Desa_Tlogowatu_Media_Vault';
      var folders = DriveApp.getFoldersByName(folderName);
      var folder;
      if (folders.hasNext()) {
        folder = folders.next();
      } else {
        folder = DriveApp.createFolder(folderName);
        try {
          folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        } catch (fErr) {}
      }
      
      var base64Data = payload.base64Data ? (payload.base64Data.split(',')[1] || payload.base64Data) : '';
      if (!base64Data) {
        return createJsonResponse({ success: false, error: 'Data file base64 tidak ditemukan atau kosong.' });
      }

      var contentType = payload.mimeType || 'image/png';
      var fileName = payload.fileName || ('upload_' + Date.now());
      var decodedBytes = Utilities.base64Decode(base64Data);
      var blob = Utilities.newBlob(decodedBytes, contentType, fileName);
      var file = folder.createFile(blob);
      
      try {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (sErr) {}
      
      var driveUrl = 'https://lh3.googleusercontent.com/d/' + file.getId();
      var directUrl = 'https://drive.google.com/uc?export=view&id=' + file.getId();
      
      return createJsonResponse({ 
        success: true, 
        fileUrl: driveUrl, 
        directUrl: directUrl, 
        fileId: file.getId(),
        fileName: fileName
      });
    }
    
    return createJsonResponse({ success: true, message: 'Apps Script Ready', action: action, spreadsheetName: ss.getName() });
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() });
  }
}

function initSpreadsheetStructure(ss) {
  var sheets = {
    'Data_Petani': ['id', 'rtId', 'tipe', 'namaKrt', 'nama', 'nik', 'telepon', 'kategori', 'varietasDetail', 'jumlahPohon', 'tahunPertamaMenanam', 'varietas', 'faseTanaman', 'rataRataProduksiPerPohon', 'jumlahPanen', 'volumeDijual', 'hargaJualRataRata', 'alamatDusun', 'statusKemitraan', 'tanggalInput'],
    'Data_Peternak': ['id', 'rtId', 'tipe', 'namaKrt', 'nama', 'nik', 'telepon', 'kategori', 'varietasDetail', 'jantan', 'betina', 'anakSapi', 'populasiSapiEkor', 'jenisSapi', 'jenisPakan', 'konsentratPerEkor', 'rumputPerEkor', 'pakanLainnyaPerEkor', 'kelahiran', 'kematian', 'estimasiProduksi', 'alamatDusun', 'statusKemitraan', 'tanggalInput'],
    'Data_RT': ['id', 'rtNumber', 'rwNumber', 'dusun', 'ketuaRT', 'statistik', 'komoditasUnggulan', 'programKerja'],
    'Data_Demografi_RT': ['rtId', 'dusun', 'namaKetua', 'teleponKetua', 'periodeKetua', 'totalJiwa', 'jumlahKK', 'lakiLaki', 'perempuan', 'petaniAlpukat', 'peternakSapi', 'populasiSapi', 'luasLahanAlpukat', 'produksiAlpukatBulanan', 'produksiSusuHarian', 'tanggalUpdate'],
    'Statistik_Komoditas': ['rtId', 'dusun', 'petaniAlpukat', 'luasLahanAlpukatHa', 'produksiAlpukatTonBulan', 'peternakSapi', 'populasiSapiEkor', 'produksiSusuLiterHari', 'tanggalUpdate'],
    'Perangkat_Desa': ['id', 'nama', 'jabatan', 'nip', 'fotoUrl', 'kontak', 'email', 'kategori', 'profil', 'tugasUtama'],
    'Pengaturan_Website': ['key', 'value'],
    'Berita_Kegiatan': ['id', 'title', 'slug', 'category', 'date', 'author', 'readTime', 'summary', 'content', 'imageUrl', 'imageAlt', 'tags']
  };
  
  for (var name in sheets) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.getRange(1, 1, 1, sheets[name].length).setValues([sheets[name]]);
      sheet.getRange(1, 1, 1, sheets[name].length).setFontWeight('bold').setBackground('#1b4332').setFontColor('#ffffff');
      try { sheet.setFrozenRows(1); } catch (e) {}
    }
  }
}

function getSheetData(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  
  var headers = values[0];
  var result = [];
  for (var i = 1; i < values.length; i++) {
    var rowFirstCell = String(values[i][0] || '').trim().toUpperCase();
    var rowNameCell = String(values[i][4] || '').trim().toUpperCase();

    // Skip Total / Summary rows so they are not treated as farmer records
    if (rowFirstCell.indexOf('TOTAL') === 0 || rowNameCell.indexOf('TOTAL') === 0) {
      continue;
    }

    // Check if entire row is empty
    var isAllEmpty = true;
    for (var col = 0; col < headers.length; col++) {
      if (values[i][col] !== '' && values[i][col] !== null && values[i][col] !== undefined) {
        isAllEmpty = false;
        break;
      }
    }
    if (isAllEmpty) continue;

    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var val = values[i][j];
      if (typeof val === 'string' && (val.indexOf('{') === 0 || val.indexOf('[') === 0)) {
        try {
          obj[headers[j]] = JSON.parse(val);
        } catch (e) {
          obj[headers[j]] = val;
        }
      } else {
        obj[headers[j]] = val;
      }
    }
    result.push(obj);
  }
  return result;
}

function getColumnLetter(colIndex) {
  var temp, letter = '';
  while (colIndex > 0) {
    temp = (colIndex - 1) % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    colIndex = Math.floor((colIndex - temp - 1) / 26);
  }
  return letter;
}

function saveFarmerOrLivestockWithRTSubtotals(sheet, sheetName, headers, dataArray) {
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#1b4332').setFontColor('#ffffff');
  try { sheet.setFrozenRows(1); } catch (e) {}

  if (!dataArray || dataArray.length === 0) return;

  // Group data items by rtId (e.g. "RT 01", "RT 02", etc.)
  var groups = {};
  var rtOrder = [];
  for (var i = 0; i < dataArray.length; i++) {
    var item = dataArray[i];
    var rtId = String(item.rtId || 'RT 01').trim();
    if (!groups[rtId]) {
      groups[rtId] = [];
      rtOrder.push(rtId);
    }
    groups[rtId].push(item);
  }

  // Sort RTs naturally (e.g. RT 01, RT 02...)
  rtOrder.sort(function(a, b) {
    var numA = parseInt(a.replace(/[^0-9]/g, ''), 10) || 0;
    var numB = parseInt(b.replace(/[^0-9]/g, ''), 10) || 0;
    if (numA !== numB) return numA - numB;
    return a.localeCompare(b);
  });

  var currentRow = 2;
  var rtSubtotalRows = [];

  for (var r = 0; r < rtOrder.length; r++) {
    var currentRtId = rtOrder[r];
    var rtItems = groups[currentRtId];
    if (!rtItems || rtItems.length === 0) continue;

    var startRow = currentRow;
    var dataMatrix = [];

    for (var d = 0; d < rtItems.length; d++) {
      var item = rtItems[d];
      var row = [];
      for (var h = 0; h < headers.length; h++) {
        var key = headers[h];
        var val = item[key];
        row.push(val !== undefined && val !== null ? (typeof val === 'object' ? JSON.stringify(val) : val) : '');
      }
      dataMatrix.push(row);
    }

    sheet.getRange(startRow, 1, dataMatrix.length, headers.length).setValues(dataMatrix);
    currentRow += dataMatrix.length;
    var endRow = currentRow - 1;
    var subtotalRowNum = currentRow;
    rtSubtotalRows.push(subtotalRowNum);

    // Build Subtotal Row for this RT
    var subtotalRow = [];
    for (var col = 0; col < headers.length; col++) {
      var colName = headers[col];
      var colLetter = getColumnLetter(col + 1);
      var rtRange = colLetter + startRow + ':' + colLetter + endRow;

      if (sheetName === 'Data_Petani') {
        if (colName === 'id') {
          subtotalRow.push('TOTAL ' + currentRtId);
        } else if (colName === 'rtId') {
          subtotalRow.push(currentRtId);
        } else if (colName === 'nama') {
          subtotalRow.push('="Total: " & COUNTA(' + getColumnLetter(headers.indexOf('nama') + 1) + startRow + ':' + getColumnLetter(headers.indexOf('nama') + 1) + endRow + ') & " Petani"');
        } else if (colName === 'jumlahPohon' || colName === 'volumeDijual' || colName === 'rataRataProduksiPerPohon' || colName === 'jumlahPanen') {
          subtotalRow.push('=SUM(' + rtRange + ')');
        } else if (colName === 'hargaJualRataRata') {
          subtotalRow.push('=IFERROR(ROUND(AVERAGE(' + rtRange + '), 0), 0)');
        } else if (colName === 'tanggalInput') {
          subtotalRow.push('Total ' + currentRtId);
        } else {
          subtotalRow.push('');
        }
      } else { // Data_Peternak
        if (colName === 'id') {
          subtotalRow.push('TOTAL ' + currentRtId);
        } else if (colName === 'rtId') {
          subtotalRow.push(currentRtId);
        } else if (colName === 'nama') {
          subtotalRow.push('="Total: " & COUNTA(' + getColumnLetter(headers.indexOf('nama') + 1) + startRow + ':' + getColumnLetter(headers.indexOf('nama') + 1) + endRow + ') & " Peternak"');
        } else if (colName === 'jantan' || colName === 'betina' || colName === 'anakSapi' || colName === 'populasiSapiEkor' || colName === 'kelahiran' || colName === 'kematian') {
          subtotalRow.push('=SUM(' + rtRange + ')');
        } else if (colName === 'tanggalInput') {
          subtotalRow.push('Total ' + currentRtId);
        } else {
          subtotalRow.push('');
        }
      }
    }

    var subtotalRange = sheet.getRange(subtotalRowNum, 1, 1, headers.length);
    subtotalRange.setValues([subtotalRow]);
    
    if (sheetName === 'Data_Petani') {
      subtotalRange.setFontWeight('bold')
                   .setBackground('#d1fae5')
                   .setFontColor('#064e3b')
                   .setBorder(true, false, true, false, false, false, '#059669', SpreadsheetApp.BorderStyle.SOLID);
    } else {
      subtotalRange.setFontWeight('bold')
                   .setBackground('#ffedd5')
                   .setFontColor('#7c2d12')
                   .setBorder(true, false, true, false, false, false, '#d97706', SpreadsheetApp.BorderStyle.SOLID);
    }

    currentRow++;
  }

  // Grand Total Row (TOTAL KESELURUHAN DESA)
  var grandTotalRowNum = currentRow;
  var grandTotalRow = [];
  for (var col = 0; col < headers.length; col++) {
    var colName = headers[col];
    var colLetter = getColumnLetter(col + 1);

    // List of subtotal cells for this column
    var subtotalCells = rtSubtotalRows.map(function(rNum) { return colLetter + rNum; }).join(',');

    if (sheetName === 'Data_Petani') {
      if (colName === 'id') {
        grandTotalRow.push('TOTAL KESELURUHAN DESA');
      } else if (colName === 'nama') {
        var nameSubtotalCells = rtSubtotalRows.map(function(rNum) { return getColumnLetter(headers.indexOf('jumlahPohon') + 1) + rNum; });
        grandTotalRow.push('="Total Seluruh RT"');
      } else if (colName === 'jumlahPohon' || colName === 'volumeDijual' || colName === 'rataRataProduksiPerPohon' || colName === 'jumlahPanen') {
        grandTotalRow.push('=SUM(' + subtotalCells + ')');
      } else if (colName === 'hargaJualRataRata') {
        grandTotalRow.push('=IFERROR(ROUND(AVERAGE(' + subtotalCells + '), 0), 0)');
      } else if (colName === 'tanggalInput') {
        grandTotalRow.push('Total Seluruh RT');
      } else {
        grandTotalRow.push('');
      }
    } else { // Data_Peternak
      if (colName === 'id') {
        grandTotalRow.push('TOTAL KESELURUHAN DESA');
      } else if (colName === 'nama') {
        grandTotalRow.push('="Total Seluruh RT"');
      } else if (colName === 'jantan' || colName === 'betina' || colName === 'anakSapi' || colName === 'populasiSapiEkor' || colName === 'kelahiran' || colName === 'kematian') {
        grandTotalRow.push('=SUM(' + subtotalCells + ')');
      } else if (colName === 'tanggalInput') {
        grandTotalRow.push('Total Seluruh RT');
      } else {
        grandTotalRow.push('');
      }
    }
  }

  var grandTotalRange = sheet.getRange(grandTotalRowNum, 1, 1, headers.length);
  grandTotalRange.setValues([grandTotalRow]);

  if (sheetName === 'Data_Petani') {
    grandTotalRange.setFontWeight('bold')
                   .setBackground('#a7f3d0')
                   .setFontColor('#002114')
                   .setBorder(true, false, true, false, false, false, '#047857', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);

    var colPohonIdx = headers.indexOf('jumlahPohon');
    if (colPohonIdx !== -1) sheet.getRange(2, colPohonIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colAvgPohonIdx = headers.indexOf('rataRataProduksiPerPohon');
    if (colAvgPohonIdx !== -1) sheet.getRange(2, colAvgPohonIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colJmlPanenIdx = headers.indexOf('jumlahPanen');
    if (colJmlPanenIdx !== -1) sheet.getRange(2, colJmlPanenIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colVolIdx = headers.indexOf('volumeDijual');
    if (colVolIdx !== -1) sheet.getRange(2, colVolIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colHargaIdx = headers.indexOf('hargaJualRataRata');
    if (colHargaIdx !== -1) sheet.getRange(2, colHargaIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('"Rp"#,##0');
  } else {
    grandTotalRange.setFontWeight('bold')
                   .setBackground('#fed7aa')
                   .setFontColor('#2d1600')
                   .setBorder(true, false, true, false, false, false, '#b45309', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);

    var colPopIdx = headers.indexOf('populasiSapiEkor');
    if (colPopIdx !== -1) sheet.getRange(2, colPopIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colJantanIdx = headers.indexOf('jantan');
    if (colJantanIdx !== -1) sheet.getRange(2, colJantanIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colBetinaIdx = headers.indexOf('betina');
    if (colBetinaIdx !== -1) sheet.getRange(2, colBetinaIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
    var colPedetIdx = headers.indexOf('anakSapi');
    if (colPedetIdx !== -1) sheet.getRange(2, colPedetIdx + 1, grandTotalRowNum - 1, 1).setNumberFormat('#,##0');
  }
}

function saveSheetData(ss, sheetName, dataArray) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  
  if (!dataArray || dataArray.length === 0) {
    sheet.clearContents();
    return;
  }

  // Predefined standard headers if available to ensure correct column order
  var standardHeaders = {
    'Data_Petani': ['id', 'rtId', 'tipe', 'namaKrt', 'nama', 'nik', 'telepon', 'kategori', 'varietasDetail', 'jumlahPohon', 'tahunPertamaMenanam', 'varietas', 'faseTanaman', 'rataRataProduksiPerPohon', 'jumlahPanen', 'volumeDijual', 'hargaJualRataRata', 'alamatDusun', 'statusKemitraan', 'tanggalInput'],
    'Data_Peternak': ['id', 'rtId', 'tipe', 'namaKrt', 'nama', 'nik', 'telepon', 'kategori', 'varietasDetail', 'jantan', 'betina', 'anakSapi', 'populasiSapiEkor', 'jenisSapi', 'jenisPakan', 'konsentratPerEkor', 'rumputPerEkor', 'pakanLainnyaPerEkor', 'kelahiran', 'kematian', 'estimasiProduksi', 'alamatDusun', 'statusKemitraan', 'tanggalInput'],
    'Data_RT': ['id', 'rtNumber', 'rwNumber', 'dusun', 'ketuaRT', 'statistik', 'komoditasUnggulan', 'programKerja'],
    'Data_Demografi_RT': ['rtId', 'dusun', 'namaKetua', 'teleponKetua', 'periodeKetua', 'totalJiwa', 'jumlahKK', 'lakiLaki', 'perempuan', 'petaniAlpukat', 'peternakSapi', 'populasiSapi', 'luasLahanAlpukat', 'produksiAlpukatBulanan', 'produksiSusuHarian', 'tanggalUpdate'],
    'Statistik_Komoditas': ['rtId', 'dusun', 'petaniAlpukat', 'luasLahanAlpukatHa', 'produksiAlpukatTonBulan', 'peternakSapi', 'populasiSapiEkor', 'produksiSusuLiterHari', 'tanggalUpdate']
  };

  var headers = standardHeaders[sheetName];
  if (!headers) {
    var keysSet = {};
    for (var k = 0; k < dataArray.length; k++) {
      for (var key in dataArray[k]) {
        keysSet[key] = true;
      }
    }
    headers = Object.keys(keysSet);
  }
  
  if (sheetName === 'Data_Petani' || sheetName === 'Data_Peternak') {
    saveFarmerOrLivestockWithRTSubtotals(sheet, sheetName, headers, dataArray);
    return;
  }

  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#1b4332').setFontColor('#ffffff');
  try { sheet.setFrozenRows(1); } catch (e) {}

  var rows = [];
  for (var i = 0; i < dataArray.length; i++) {
    var item = dataArray[i];
    var row = [];
    for (var j = 0; j < headers.length; j++) {
      var val = item[headers[j]];
      row.push(val !== undefined && val !== null ? (typeof val === 'object' ? JSON.stringify(val) : val) : '');
    }
    rows.push(row);
  }
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function getSettingsData(ss) {
  var sheet = ss.getSheetByName('Pengaturan_Website');
  if (!sheet) return {};
  var values = sheet.getDataRange().getValues();
  var settings = {};
  for (var i = 1; i < values.length; i++) {
    if (values[i][0]) {
      try {
        settings[values[i][0]] = JSON.parse(values[i][1]);
      } catch (e) {
        settings[values[i][0]] = values[i][1];
      }
    }
  }
  return settings;
}

function saveSettingsData(ss, settingsObj) {
  var sheet = ss.getSheetByName('Pengaturan_Website');
  if (!sheet) return;
  sheet.clearContents();
  sheet.getRange(1, 1, 1, 2).setValues([['key', 'value']]).setFontWeight('bold').setBackground('#1b4332').setFontColor('#ffffff');
  
  var rows = [];
  for (var key in settingsObj) {
    var val = settingsObj[key];
    rows.push([key, typeof val === 'object' ? JSON.stringify(val) : val]);
  }
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, 2).setValues(rows);
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Custom UI Menu for Google Spreadsheet
 */
function onOpen() {
  try {
    var ui = SpreadsheetApp.getUi();
    ui.createMenu('Desa Tlogowatu')
      .addItem('⚡ Hitung Ulang Total Penjumlahan & Statistik', 'manualUpdateStatistik')
      .addItem('📊 Refresh Baris Total Data_Petani', 'manualRefreshTotals')
      .addToUi();
  } catch (err) {}
}

function manualUpdateStatistik() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  refreshSheetSummaryRows(ss);
  updateStatistikKomoditasSheet(ss);
  try {
    SpreadsheetApp.getUi().alert('Berhasil! Baris TOTAL Penjumlahan pada Data_Petani & Data_Peternak serta tab Statistik_Komoditas & Data_Demografi_RT telah diperbarui.');
  } catch (e) {}
}

function manualRefreshTotals() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  refreshSheetSummaryRows(ss);
  try {
    SpreadsheetApp.getUi().alert('Berhasil! Baris Total Penjumlahan (Pohon, Panen, Luas Lahan) telah dikalkulasi ulang.');
  } catch (e) {}
}

/**
 * Recalculates and updates the TOTAL formula rows on Data_Petani and Data_Peternak
 */
function refreshSheetSummaryRows(ss) {
  if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetNames = ['Data_Petani', 'Data_Peternak'];
  for (var s = 0; s < sheetNames.length; s++) {
    var name = sheetNames[s];
    var data = getSheetData(ss, name);
    if (data && data.length > 0) {
      saveSheetData(ss, name, data);
    }
  }
}

/**
 * Automatic trigger whenever user edits cells in Data_Petani or Data_Peternak directly in Google Sheets
 */
function onEdit(e) {
  if (!e || !e.range) return;
  var sheetName = e.range.getSheet().getName();
  if (sheetName === 'Data_Petani' || sheetName === 'Data_Peternak') {
    var ss = e.range.getSheet().getParent();
    updateStatistikKomoditasSheet(ss);
  }
}

/**
 * Calculates commodity yield aggregates
 * grouped by RT directly from Data_Petani & Data_Peternak sheets.
 * Panen Alpukat strictly uses the total jumlahPanen for each RT from Data_Petani.
 */
function updateStatistikKomoditasSheet(ss) {
  if (!ss) ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var dataPetani = getSheetData(ss, 'Data_Petani');
  var dataPeternak = getSheetData(ss, 'Data_Peternak');
  var dataRt = getSheetData(ss, 'Data_RT');

  // Combine farmers & livestock owners
  var combinedPetani = dataPetani.concat(dataPeternak);

  // Map to hold RT stats
  var rtMap = {};

  // Pre-fill with existing RTs if available
  for (var r = 0; r < dataRt.length; r++) {
    var rtItem = dataRt[r];
    var rtId = rtItem.id || ('RT ' + (rtItem.rtNumber || (r + 1)));
    var k = rtItem.ketuaRT || {};
    var s = rtItem.statistik || {};
    rtMap[rtId] = {
      rtId: rtId,
      dusun: rtItem.dusun || '',
      namaKetua: k.nama || '',
      teleponKetua: k.telepon || '',
      periodeKetua: k.periode || '',
      totalJiwa: s.totalJiwa || 0,
      jumlahKK: s.jumlahKK || 0,
      lakiLaki: s.lakiLaki || 0,
      perempuan: s.perempuan || 0,
      petaniAlpukatSet: {},
      peternakSapiSet: {},
      luasLahanAlpukatHa: 0,
      produksiAlpukatTonBulan: 0,
      populasiSapiEkor: 0,
      produksiSusuLiterHari: 0
    };
  }

  // Iterate all farmer records and aggregate per RT
  for (var i = 0; i < combinedPetani.length; i++) {
    var f = combinedPetani[i];
    if (!f) continue;

    var rtId = (f.rtId || 'RT 01').trim();
    if (!rtMap[rtId]) {
      rtMap[rtId] = {
        rtId: rtId,
        dusun: f.alamatDusun || f.dusun || '',
        namaKetua: '',
        teleponKetua: '',
        periodeKetua: '',
        totalJiwa: 0,
        jumlahKK: 0,
        lakiLaki: 0,
        perempuan: 0,
        petaniAlpukatSet: {},
        peternakSapiSet: {},
        luasLahanAlpukatHa: 0,
        produksiAlpukatTonBulan: 0,
        populasiSapiEkor: 0,
        produksiSusuLiterHari: 0
      };
    }

    var entry = rtMap[rtId];
    var farmerKey = f.nik || f.nama || f.id || ('f_' + i);

    // 1. Avocado Farmer Calculation (Panen Alpukat from total jumlahPanen for each RT)
    var isAlpukat = f.tipe === 'alpukat' || 
                    (f.kategori && String(f.kategori).toLowerCase().indexOf('alpukat') !== -1) || 
                    f.kategori === 'Petani & Peternak';

    if (isAlpukat) {
      entry.petaniAlpukatSet[farmerKey] = true;
      entry.luasLahanAlpukatHa += (parseFloat(f.luasLahanHa) || 0);

      var jmlPanen = parseFloat(f.jumlahPanen) || 0;
      entry.produksiAlpukatTonBulan += jmlPanen;
    }

    // 2. Livestock Cattle Farmer Calculation
    var isSapi = f.tipe === 'sapi' || 
                 (f.kategori && String(f.kategori).toLowerCase().indexOf('sapi') !== -1) || 
                 (f.kategori && String(f.kategori).toLowerCase().indexOf('peternak') !== -1) || 
                 f.kategori === 'Petani & Peternak';

    if (isSapi) {
      entry.peternakSapiSet[farmerKey] = true;
      var sumEkor = (parseFloat(f.jantan) || 0) + (parseFloat(f.betina) || 0) + (parseFloat(f.anakSapi) || 0);
      entry.populasiSapiEkor += (sumEkor > 0 ? sumEkor : (parseFloat(f.populasiSapiEkor) || 0));

      var milkLiter = 0;
      if (f.estimasiProduksi) {
        var strEstSapi = String(f.estimasiProduksi);
        var matchLiter = strEstSapi.match(/(\d+(?:[\.,]\d+)?)\s*Liter/i);
        if (matchLiter) {
          milkLiter = parseFloat(matchLiter[1].replace(',', '.'));
        } else if (f.betina && parseFloat(f.betina) > 0) {
          milkLiter = parseFloat(f.betina) * 12;
        }
      } else if (f.betina && parseFloat(f.betina) > 0) {
        milkLiter = parseFloat(f.betina) * 12;
      }
      entry.produksiSusuLiterHari += milkLiter;
    }
  }

  // Convert map to array rows
  var komoditasRows = [];
  var demografiRows = [];

  for (var keyId in rtMap) {
    var item = rtMap[keyId];
    var petaniAlpukatCount = Object.keys(item.petaniAlpukatSet).length;
    var peternakSapiCount = Object.keys(item.peternakSapiSet).length;
    var roundedLuas = Math.round(item.luasLahanAlpukatHa * 10) / 10;
    var roundedAlpukatPanen = Math.round(item.produksiAlpukatTonBulan * 100) / 100;
    var roundedPopulasiSapi = Math.round(item.populasiSapiEkor);
    var roundedSusuLiter = Math.round(item.produksiSusuLiterHari);

    komoditasRows.push({
      rtId: item.rtId,
      dusun: item.dusun,
      petaniAlpukat: petaniAlpukatCount,
      luasLahanAlpukatHa: roundedLuas,
      produksiAlpukatTonBulan: roundedAlpukatPanen,
      peternakSapi: peternakSapiCount,
      populasiSapiEkor: roundedPopulasiSapi,
      produksiSusuLiterHari: roundedSusuLiter,
      tanggalUpdate: new Date().toISOString()
    });

    demografiRows.push({
      rtId: item.rtId,
      dusun: item.dusun,
      namaKetua: item.namaKetua,
      teleponKetua: item.teleponKetua,
      periodeKetua: item.periodeKetua,
      totalJiwa: item.totalJiwa,
      jumlahKK: item.jumlahKK,
      lakiLaki: item.lakiLaki,
      perempuan: item.perempuan,
      petaniAlpukat: petaniAlpukatCount,
      peternakSapi: peternakSapiCount,
      populasiSapi: roundedPopulasiSapi,
      luasLahanAlpukat: roundedLuas,
      produksiAlpukatBulanan: roundedAlpukatPanen,
      produksiSusuHarian: roundedSusuLiter,
      tanggalUpdate: new Date().toISOString()
    });
  }

  saveSheetData(ss, 'Statistik_Komoditas', komoditasRows);
  saveSheetData(ss, 'Data_Demografi_RT', demografiRows);
}
`;
