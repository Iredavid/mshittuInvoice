import { inject, Injectable, signal } from '@angular/core';
import { collection, deleteDoc, doc, Firestore, getDoc, getDocs, limit, orderBy, query, runTransaction, setDoc, startAfter, writeBatch } from '@angular/fire/firestore';
import { getDownloadURL, ref, uploadBytes, Storage } from '@angular/fire/storage';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
(pdfMake as any).vfs = pdfFonts.vfs;
// import invoicesJson from '../../../inv.json';
import jsonInv from '../../../ip_clients.json'
@Injectable({
  providedIn: 'root'
})
export class Data {
  customerData = signal<any[]>([]);
  invoiceData = signal<any[]>([]);
  lastDoc: any = null;
  db = inject(Firestore);
  storage = inject(Storage)
  isGenerating: boolean = false;
  constructor() { }
//   SELECT 
//     JSON_OBJECT(
//         'items', JSON_ARRAYAGG(
//             JSON_OBJECT(
//                 'sn', ii.item_id,
//                 'quantity', ii.item_quantity,
//                 'price', ii.item_price,
//                 'description', ii.item_description,
//                 'discount', 0,
//                 'tax', 0,
//                 'lineTotal', iii.item_total
//             )
//         ),
//         'date', DATE_FORMAT(i.invoice_date_created, '%Y-%m-%d'),
//         'invoiceNumber', i.invoice_number,
//         'customerName', c.client_name,
//         'subtotal', iv.invoice_item_subtotal,
//         'totalTax', iv.invoice_item_tax_total,
//         'totalPrice', iv.invoice_total,
//         'customerAddress', CONCAT_WS(' ', c.client_address_1, c.client_address_2, c.client_city, c.client_state),
//         'phone', c.client_phone,
//         'email', c.client_email,
//         'web', c.client_web,
//         'paid', iv.invoice_paid,
//         'balance', iv.invoice_balance
//     ) AS json_output
// FROM 
//     ip_invoices i
// LEFT JOIN 
//     ip_invoice_items ii ON i.invoice_id = ii.invoice_id
// LEFT JOIN 
//     ip_invoice_item_amounts iii ON ii.item_id = iii.item_id
// LEFT JOIN 
//     ip_invoice_amounts iv ON i.invoice_id = iv.invoice_id
// LEFT JOIN 
//     ip_clients c ON i.client_id = c.client_id
// GROUP BY 
//     i.invoice_id
// ORDER BY 
//     i.invoice_id;

// SELECT 
//   JSON_OBJECT(
//     'customerName', c.client_name,
//     'customerAddress', CONCAT_WS(' ', c.client_address_1, c.client_address_2, c.client_city, c.client_state),
//     'phone', c.client_phone,
//     'email', c.client_email,
//     'web', c.client_web
//   ) AS json_output
// FROM ip_clients c;



  async readData() {
     console.log(jsonInv[2]?.data);
    // Parse invoice_json for each row
    const parsedInvoices = jsonInv[2].data?.map((row: any) => JSON.parse(row.json_output));
    console.log(parsedInvoices);
    const batch = writeBatch(this.db);
    const invoicesCol = collection(this.db, 'customers');
    parsedInvoices?.forEach((invoice: any) => {
      const invoiceRef = doc(invoicesCol);
      // const itemsWithSn = invoice.items.map((item: any, index: number) => ({
      //   ...item,
      //   sn: index + 1
      // }));
      batch.set(invoiceRef, {
        address : invoice.customerAddress,
        email: invoice.email,
        id:invoiceRef.id,
        name: invoice.customerName,
        phone: invoice.phone,
        // web: invoice.web,
        // paid: invoice.paid,
        // balance: invoice.balance,
        // items: itemsWithSn,
        // date: new Date(invoice.date),
        // invoiceNumber: invoice.invoiceNumber,
        // id: invoiceRef.id,
        // customerName: invoice.customerName,
        // subtotal: invoice.subtotal,
        // totalTax: invoice.totalTax,
        // totalPrice: invoice.totalPrice,
        // address: invoice.customerAddress,
        // phone: invoice.phone || invoice.web,
        // email: invoice.email,
        // paid: invoice.paid,
        // balance: invoice.balance,
        // compImg: "https://firebasestorage.googleapis.com/v0/b/mshittu2021-9ae81.appspot.com/o/companyLogo%2FLes%20Gilles%20Limited?alt=media&token=f6e8e859-680c-45b6-b138-6f098337a152",
        // compName: "Les Gilles Limited",
        // compAddress: "2/5 Idowu Ajao Street, off Mojola Street, Ajao Estate",
        // compEmail: "info@lesgilles.com",
        // compPhone: "08095849363",
        // compWebsite: "www.lesgilles.com",
        // compBankName: "Access Bank",
        // compAcctName: "Les Gilles Limited",
        // compAcctNumber: "3008464628"
      });
    });
    await batch.commit();
    console.log('✅ Invoices imported successfully!');
  }

  async getCustomers() {
    const customerRef = collection(this.db, 'customers');
    const customerSnapshot = await getDocs(customerRef);
    this.customerData().length = 0;
    customerSnapshot.docs.map(doc =>
      this.customerData().push({
        id: doc.id,
        ...doc.data()
      }));
  }

  async addCustomer(customers: any) {
    const customerRef = doc(collection(this.db, 'customers'));
    await setDoc(customerRef, {
      ...customers,
      id: customerRef.id,
    })
  }
  async getCustomerDataById(id: any) {
    const customerRef = doc(this.db, 'customers', id);
    const customerSnapshot = await getDoc(customerRef);
    return customerSnapshot.data();
  }

  async addInvoice(invoice: any) {
    // console.log(invoice);
    const counterRef = doc(this.db, "counter", "invoices"); // special counter doc
    const newInvoiceNumber = await runTransaction(this.db, async (transaction) => {
      const snap = await transaction.get(counterRef);
      let nextNumber = 1;
      if (snap.exists()) {
        const data = snap.data();
        nextNumber = (data["lastNumber"] || 0) + 1;
      }
      // update counter
      transaction.set(counterRef, { lastNumber: nextNumber }, { merge: true });
      return nextNumber
      // return `INV${String(nextNumber).padStart(3, "0")}`;
    });
    const invoicesRef = doc(collection(this.db, 'invoices'));
    await setDoc(invoicesRef, { ...invoice, invoiceNumber: newInvoiceNumber, id: invoicesRef.id });
    // console.log('Invoice added:', invoice);
  }

  async addCompany(companyData: any) {
    const companyRef = doc(this.db, 'companyDetails', 'companyInfo');
    await setDoc(companyRef, {
      ...companyData,
      id: companyRef.id,
    }, { merge: true });
  }

  async getCompany() {
    const companyRef = doc(this.db, 'companyDetails', 'companyInfo');
    const compDet = await getDoc(companyRef);
    return compDet.data();
  }

  async deleteInvoice(invoiceId: string) {
    const invoiceRef = doc(this.db, 'invoices', invoiceId);
    await deleteDoc(invoiceRef);
    await this.getInvoices();
    // console.log('Invoice deleted:', invoiceId);
  }

  async getNewData(){
    this.invoiceData().length = 0;
    this.lastDoc = null
    await this.getInvoices();
  }

  async getInvoices(batchSize = 20) {
    const invoicesRef = collection(this.db, 'invoices');
    let q;
    if (this.lastDoc) {
      q = query(invoicesRef, orderBy('date', 'desc'), startAfter(this.lastDoc), limit(batchSize));
    } else {
      q = query(invoicesRef, orderBy('date', 'desc'), limit(batchSize));
    }
    const invoicesSnapshot = await getDocs(q);
    if (!invoicesSnapshot.empty) {
      this.lastDoc = invoicesSnapshot.docs[invoicesSnapshot.docs.length - 1];
    }
    this.invoiceData.update(data => [
      ...data,
      ...invoicesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
    ]);
  }
  invoiceToDate(date: any) {
    return date.toDate().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
  editAddress(address: string) {
    const formattedAddress = address?.replace(/,/g, "\n");
    return formattedAddress;
  }

  convertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  // Simple upload method
  async uploadImage(file: File, path: string): Promise<any> {
    try {
      // Upload to Firebase Storage
      const storageRef = ref(this.storage, `companyLogo/${path}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      return url
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  async getBase64WhenNeeded(url: string, format: 'png' | 'jpeg' | 'webp' = 'png'): Promise<any> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Handle CORS if needed
      img.onload = function () {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const mime = `image/${format}`;
        const base64 = canvas.toDataURL(mime); // or 'image/png'
        resolve(base64);
      };

      img.onerror = reject;
      img.src = url;
    });
  }

  // async searchByKeywords(collectionName: string, searchTerm: string) {
  //   try {
  //     console.log('Searching for:', searchTerm);

  //     // Reset results
  //     this.invoiceData.set([]);

  //     const trimmed = searchTerm.trim();
  //     if (!trimmed) {
  //       return [];
  //     }

  //     // ✅ Make sure to match how data is stored (case sensitive!)
  //     const q = query(
  //       collection(this.db, collectionName),
  //       where('customerName', '>=', trimmed),
  //       where('customerName', '<=', trimmed + '\uf8ff'),
  //       limit(10)
  //     );

  //     const snapshot = await getDocs(q);

  //     const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  //     this.invoiceData.set(results); // ✅ update signal

  //     console.log('Search results:', results);
  //     return results;

  //   } catch (error) {
  //     console.error('Search error:', error);
  //     return [];
  //   }
  // }

  // // Method 3: Multi-field Search with Keywords Array
  // async searchByKeywords(collectionName: string, searchTerm: string) {
  //   try {
  //     console.log('Searching for:', searchTerm);

  //     // Clear previous results
  //     this.invoiceData().length = 0;

  //     // Define fields to search
  //     const field = 'customerName';
  //     const allResults = new Map(); // Use Map to avoid duplicates
  //     const searchLower = searchTerm.toLowerCase().trim();

  //     if (!searchLower) {
  //       return [];
  //     }

  //     // Search each field separately
  //     // for (const field of fieldsToSearch) {
  //       try {
  //         const q = query(
  //           collection(this.db, collectionName),
  //           where(field, '>=', searchLower),
  //           where(field, '<=', searchLower + '\uf8ff'), // Prefix search
  //           limit(10)
  //         );

  //         const snapshot = await getDocs(q);

  //         // Add results to Map (prevents duplicates)
  //         snapshot.docs.forEach(doc => {
  //           if (!allResults.has(doc.id)) {
  //             allResults.set(doc.id, { id: doc.id, ...doc.data() });
  //           }
  //         });

  //       } catch (fieldError) {
  //         console.log(`Search failed for field ${field}:`, fieldError);
  //       }
  //     // }

  //     // Convert Map to array
  //     const results = Array.from(allResults.values());

  //     // Update invoiceData signal
  //     results.forEach(item => this.invoiceData().push(item));

  //     console.log('Search results:', results);
  //     return results;

  //   } catch (error) {
  //     console.error('Multi-field search error:', error);
  //     return [];
  //   }
  // }


  async generatePDF(invoice: any) {
    this.isGenerating = true
    // console.log(invoice.id);

    const logo = await this.getBase64WhenNeeded(invoice.compImg);
    const safeNumber = (value: any, defaultValue: number = 0): string => {
      const num = Number(value);
      if (isNaN(num)) return '0';
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(num);
    };
    const formatCurrency = (value: any): string => {
      const num = Number(value);
      if (isNaN(num)) return '₦0.00';
      return '₦' + new Intl.NumberFormat('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(num);
    };
    const documentDefinition: any = {
      content: [
        {
          columns: [
            { width: '*', text: '' }, // empty space on left
            {
              width: 'auto',
              stack: [
                {
                  image: logo,
                  fit: [150, 100],
                  alignment: 'right',
                  margin: [0, 0, 0, 20]
                }
              ]
            }
          ]
        },

        {
          columns: [
            {
              width: '50%',
              stack: [
                { text: invoice.customerName, style: 'companyName', },
                {
                  text: this.editAddress(invoice.address),
                  style: 'address'
                },
                { text: invoice.phone, style: 'contact' }
              ]
            },
            {
              width: '50%',
              alignment: 'right',
              stack: [
                { text: invoice.compName, style: 'companyName', },
                { text: this.editAddress(invoice.compAddress), style: 'address' },
                { text: invoice.compEmail, style: 'contact' },
                // { text: companyDet.website, style: 'contact' }
              ]
            }
          ],
          columnGap: 20,
          margin: [0, 0, 0, 30]
        },
        {
          columns: [
            {
              width: '*',
              text: '',
            },
            {
              width: '50%',
              alignment: 'right',
              stack: [{
                columns: [
                  {
                    width: '50%', style: 'invoiceDetail',
                    stack: [
                      { text: 'Amount Due', style: 'invoiceDetail' },
                      { text: 'Invoice Date:', style: 'invoiceDetail' },
                    ]
                  },
                  {
                    width: '50%',
                    stack: [
                      { text: formatCurrency(invoice.balance || 0.00), style: 'amountDue' },
                      { text: this.invoiceToDate(invoice.date) || '28-Aug-2025', style: 'invoiceDetail' },
                    ]
                  }
                ]
              }

              ]
            },
          ],
          margin: [0, 0, 0, 20]
        },
        {
          columns: [
            {
              width: '50%',
              text: `Invoice no: ${String(invoice.invoiceNumber).padStart(3, "0")}`, style: 'invoiceNumber',
            },
            {
              width: '50%',
              text: '',
              alignment: 'right',
            }
          ]
          ,
          margin: [0, 0, 0, 20]
        },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto'],
            body: [
              // Header row
              [
                { text: 'Item', style: 'tableHeader' },
                { text: 'Description', style: 'tableHeader', },
                { text: 'Qty', style: 'tableHeader' },
                { text: 'Price', style: 'tableHeader' },
                { text: 'Discount%', style: 'tableHeader' },
                // { text: 'Tax', style: 'tableHeader' },
                { text: 'Line Total', style: 'tableHeader' }

              ],
              ...(invoice.items || []).map((item: any) => [
                { text: String(item.sn || ''), style: 'tableCell' },
                { text: String(item.description || ''), style: 'tableCell', alignment: 'center' },
                { text: String(safeNumber(item.quantity)), style: 'tableCell' },
                { text: formatCurrency(item.price), style: 'tableCell' },
                { text: safeNumber(item.discount), style: 'tableCell' },
                // { text: safeNumber(item.tax), style: 'tableCell' },
                { text: formatCurrency(item.lineTotal), style: 'tableCell' }
              ]),
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 20]
        },

        {
          columns: [
            {
              width: '*', text: ''
            },
            {
              width: '50%',
              stack: [
                {
                  table: {
                    widths: ['*', 'auto'],
                    body: [
                      [
                        { text: 'Subtotal', style: 'summaryLabel' },
                        {
                          text: formatCurrency(invoice.subtotal
                          ), style: 'summaryValue'
                        }
                      ],
                      // [
                      //   { text: 'Total Discount', style: 'summaryLabel' },
                      //   { text: formatCurrency(invoice.totalDiscount), style: 'summaryValue' }
                      // ],
                      [
                        { text: `VAT(${invoice.tax || 7.5}%)`, style: 'summaryLabel' },
                        { text: formatCurrency(invoice.totalTax), style: 'summaryValue' }
                      ],
                      [
                        { text: 'Total', style: 'summaryLabelBold' },
                        { text: formatCurrency(invoice.totalPrice), style: 'summaryValueBold' }
                      ],
                      [
                        { text: 'Paid', style: 'summaryLabel' },
                        { text: formatCurrency(invoice.paid || 0.00), style: 'summaryValue' }
                      ],
                      [
                        { text: 'Balance', style: 'summaryLabelBold' },
                        { text: formatCurrency(invoice.balance || 0.00), style: 'summaryValueBold' }
                      ]
                    ]
                  },
                  layout: 'noBorders'
                },
              ]
            }
          ]
        },
        {
          width: 100, text: `${invoice.compBankName}.${invoice.compAcctNumber}.${invoice.compAcctName}`, style: 'companyHeader',
          absolutePosition: { x: 50, y: 780 }, // Adjust coordinates as needed

        }, // Empty space
      ],


      styles: {
        companyHeader: {
          fontSize: 13,
          bold: true,
          margin: [0, 0, 0, 5],
          alignment: 'left'
        },
        companyName: {
          fontSize: 15,
          bold: true,
          margin: [0, 0, 0, 10]
        },
        address: {
          fontSize: 12,
          lineHeight: 1.3,
          margin: [0, 0, 0, 5]
        },
        contact: {
          fontSize: 12,
          margin: [0, 0, 0, 5]
        },
        invoiceDetail: {
          fontSize: 12,
          margin: [0, 2, 0, 2]
        },
        amountDue: {
          fontSize: 12,
          bold: true,
          color: '#d32f2f',
          margin: [0, 2, 0, 2]
        },
        invoiceNumber: {
          fontSize: 16,
          bold: true,
          margin: [0, 2, 0, 2]
        },
        tableHeader: {
          alignment: 'center',
          fontSize: 12,
          bold: true,
          fillColor: '#f5f5f5',
          margin: [0, 8, 0, 8],
        },
        tableCell: {
          fontSize: 11,
          margin: [2, 5, 2, 5],
          alignment: 'center',
        },
        summaryLabel: {
          fontSize: 12,
          alignment: 'right',
          margin: [0, 3, 10, 3]
        },
        summaryValue: {
          fontSize: 12,
          alignment: 'right',
          margin: [0, 3, 0, 3]
        },
        summaryLabelBold: {
          fontSize: 14,
          bold: true,
          alignment: 'right',
          margin: [0, 3, 10, 3]
        },
        summaryValueBold: {
          fontSize: 14,
          bold: true,
          alignment: 'right',
          margin: [0, 3, 0, 3]
        }
      },

      defaultStyle: {
        fontSize: 12,
      },

      // pageMargins: [40, 40, 40, 40]
    };

    try {
      pdfMake.createPdf(documentDefinition).open();
      this.isGenerating = false
    } catch (error) {
      console.error('PDF generation failed:', error);
      this.isGenerating = false
      console.log('Invoice data:', invoice);
    }
  }
}

