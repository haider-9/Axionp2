'use client';

import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable, { type RowInput } from 'jspdf-autotable';
import type { OrderData } from '@/types';
import { formatInvoiceOptions, getOrderVariantOptions } from '../orderVariants';

interface DownloadPDFButtonProps {
  order: OrderData;
  orderId: string;
}

// TypeScript fix for lastAutoTable
declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable?: {
      finalY?: number;
    };
  }
}

export default function DownloadPDFButton({ order, orderId }: DownloadPDFButtonProps) {
  const handleDownloadPDF = () => {
    try {
      const theme = getComputedStyle(document.documentElement);
      const brand = theme.getPropertyValue('--color-logo').trim();
      const foreground = theme.getPropertyValue('--invoice-foreground').trim();
      const secondary = theme.getPropertyValue('--invoice-secondary').trim();
      const muted = theme.getPropertyValue('--invoice-muted').trim();
      const onBrand = theme.getPropertyValue('--primary-foreground').trim();
      const doc = new jsPDF('p', 'pt', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();

      // HEADER
      doc.setFontSize(20);
      doc.setTextColor(brand);
      doc.text('AXION', pageWidth / 2, 40, { align: 'center' });
      doc.setFontSize(10);
      doc.setTextColor(secondary);
      doc.text('Your Trusted E-commerce Partner', pageWidth / 2, 55, { align: 'center' });

      doc.setFontSize(16);
      doc.setTextColor(brand);
      doc.text(`Order Invoice`, pageWidth / 2, 80, { align: 'center' });

      // Order info
      const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      const getOrderStatus = () => {
        if (order.isCancelled) return 'Cancelled';
        if (order.isDelivered) return 'Delivered';
        if (order.isPaid) return 'Paid';
        return 'Pending';
      };

      doc.setFontSize(12);
      doc.setTextColor(foreground);

      doc.text(`Order ID: #${orderId}`, 40, 110);
      doc.text(`Order Date: ${orderDate}`, 40, 130);
      doc.text(`Status: ${getOrderStatus()}`, 40, 150);
      doc.text(`Payment: ${order.paymentMethod || 'N/A'}`, 40, 170);

      // Customer Info
      doc.text(`Customer: ${order.user?.name || 'N/A'}`, 300, 110);
      doc.text(`Email: ${order.user?.email || 'N/A'}`, 300, 130);
      doc.text(`Phone: ${order.shippingAddress?.phone || 'N/A'}`, 300, 150);

      // Shipping Address
      doc.setFontSize(12);
      doc.text('Shipping Address:', 40, 200);
      const shipping = [
        order.shippingAddress?.fullName || 'N/A',
        order.shippingAddress?.address || 'N/A',
        `${order.shippingAddress?.city || 'N/A'}, ${order.shippingAddress?.postalCode || 'N/A'}`,
        order.shippingAddress?.country || 'Pakistan',
      ];
      shipping.forEach((line, i) => doc.text(line, 40, 215 + i * 15));
      const totalShippingPrice = order.shippingPrice;
      // Products Table
      const tableData: RowInput[] = [];
      for (const item of order.orderItems ?? []) {
        tableData.push([
          { content: item.name, styles: { fontStyle: 'bold' } },
          item.qty.toString(),
          `Rs. ${item.price?.toLocaleString()}`,
          `Rs. ${totalShippingPrice.toLocaleString()}`,
          `Rs. ${(item.price * item.qty)?.toLocaleString()}`,
        ]);

        const options = formatInvoiceOptions(getOrderVariantOptions(item.variants));
        const addOns = Array.isArray(item.addons)
          ? item.addons.map(({ addonName, optionLabel, quantity }) =>
              `Add-on: ${addonName} - ${optionLabel} x${quantity}`
            )
          : [];
        if (options.length || addOns.length) {
          tableData.push([{
            colSpan: 5,
            content: [...(options.length ? ['Selected options', ...options] : []), ...addOns],
            styles: {
              fillColor: [239, 248, 253],
              textColor: secondary,
              fontSize: 9,
              cellPadding: { top: 10, right: 14, bottom: 10, left: 14 },
            },
          }]);
        }
      }

      autoTable(doc, {
        startY: 280,
        head: [['Product Name', 'Quantity', 'Unit Price','Shipping Price', 'Total']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: brand, textColor: onBrand },
        alternateRowStyles: { fillColor: [249, 249, 249] },
        columnStyles: {
          0: { cellWidth: pageWidth - 380 },
          1: { cellWidth: 60, halign: 'center' },
          2: { cellWidth: 80, halign: 'right' },
          3: { cellWidth: 80, halign: 'right' },
          4: { cellWidth: 80, halign: 'right' },
        },
      });

      // Total Amount
      let finalY = doc.lastAutoTable?.finalY || 300;
      if (finalY + 90 > doc.internal.pageSize.getHeight() - 40) {
        doc.addPage();
        finalY = 40;
      }
      doc.setFontSize(14);
      doc.setTextColor(brand);
      doc.text(
        `Total Amount: Rs. ${order.totalPrice?.toLocaleString()}`,
        pageWidth - 40,
        finalY + 30,
        { align: 'right' },
      );

      // Footer
      doc.setFontSize(10);
      doc.setTextColor(muted);
      doc.text('Thank you for your business!', pageWidth / 2, finalY + 60, { align: 'center' });
      doc.text('For queries, contact admin@axionlights.com', pageWidth / 2, finalY + 75, {
        align: 'center',
      });
      doc.text(`Generated on ${new Date().toLocaleDateString()}`, pageWidth / 2, finalY + 90, {
        align: 'center',
      });

      // Download
      doc.save(`OrderInvoice_${orderId.slice(-6)}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <Button
      onClick={handleDownloadPDF}
      className="bg-(--color-logo) hover:bg-(--color-logo)/90 text-white"
    >
      <Download className="mr-2 h-4 w-4" />
      Download PDF
    </Button>
  );
}
