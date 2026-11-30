package com.gymcontrol.controller;

import com.gymcontrol.dto.BaixaPagamentoRequest;
import com.gymcontrol.dto.PagamentoResponse;
import com.gymcontrol.model.Pagamento;
import com.gymcontrol.repository.PagamentoRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/pagamentos")
@RequiredArgsConstructor
public class PagamentoController {
    private final PagamentoRepository repo;

    @GetMapping
    public List<PagamentoResponse> listar() {
        return repo.findAllByOrderByDataVencimentoAsc().stream()
                .map(p -> new PagamentoResponse(p, repo.calcularValorAtualizado(p.getIdPagamento())))
                .toList();
    }

    @PatchMapping("/{id}/pagar")
    public ResponseEntity<Pagamento> darBaixa(@PathVariable Integer id, @RequestBody BaixaPagamentoRequest req) {
        return repo.findById(id).map(p -> {
            BigDecimal valorAtualizado = repo.calcularValorAtualizado(id);
            p.setDataPagamento(LocalDate.now());
            p.setValorPago(valorAtualizado);
            p.setFormaPagamento(req.getFormaPagamento() != null ? req.getFormaPagamento() : "PIX");
            p.setStatus("PAGO");
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping(value = "/relatorio-pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> gerarRelatorioPdf(
            @RequestParam(required = false) String mes,
            @RequestParam(required = false) Integer idAluno) throws Exception {

        List<PagamentoResponse> filtrados = repo.findAllByOrderByDataVencimentoAsc().stream()
                .filter(p -> idAluno == null || p.getMatricula().getAluno().getIdAluno().equals(idAluno))
                .filter(p -> mes == null || mes.isBlank() || p.getDataVencimento().toString().startsWith(mes))
                .map(p -> new PagamentoResponse(p, repo.calcularValorAtualizado(p.getIdPagamento())))
                .toList();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4.rotate(), 24, 24, 28, 28);
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font tituloFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(30, 41, 59));
        Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
        Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.BLACK);

        doc.add(new Paragraph("GYM CONTROL - Relatório Financeiro", tituloFont));
        String filtroTexto = String.format("Mês de Referência: %s   |   Aluno ID: %s   |   Emitido em: %s",
                (mes != null && !mes.isBlank()) ? mes : "Todos",
                (idAluno != null) ? idAluno.toString() : "Todos",
                LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
        Paragraph sub = new Paragraph(filtroTexto, subFont);
        sub.setSpacingAfter(14);
        doc.add(sub);

        PdfPTable table = new PdfPTable(new float[]{3.2f, 1.1f, 1.5f, 1.5f, 1.7f, 1.3f, 1.7f});
        table.setWidthPercentage(100);

        String[] colunas = {"Aluno", "Parcela", "Vencimento", "Valor Orig.", "Valor Atualiz.", "Status", "Forma Pgto"};
        for (String col : colunas) {
            PdfPCell cell = new PdfPCell(new Phrase(col, headerFont));
            cell.setBackgroundColor(new Color(30, 41, 59));
            cell.setPadding(6);
            table.addCell(cell);
        }

        BigDecimal totalRecebido = BigDecimal.ZERO;
        BigDecimal totalAberto = BigDecimal.ZERO;
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        for (PagamentoResponse item : filtrados) {
            Pagamento p = item.getPagamento();
            BigDecimal valAtual = item.getValorAtualizado();

            if ("PAGO".equals(p.getStatus())) {
                totalRecebido = totalRecebido.add(p.getValorPago() != null ? p.getValorPago() : valAtual);
            } else if (!"CANCELADO".equals(p.getStatus())) {
                totalAberto = totalAberto.add(valAtual);
            }

            table.addCell(new PdfPCell(new Phrase(p.getMatricula().getAluno().getNome(), cellFont)));
            table.addCell(new PdfPCell(new Phrase(p.getNumeroParcela() + "/" + p.getMatricula().getPlano().getDuracaoMeses(), cellFont)));
            table.addCell(new PdfPCell(new Phrase(p.getDataVencimento().format(fmt), cellFont)));
            table.addCell(new PdfPCell(new Phrase("R$ " + p.getValor(), cellFont)));
            table.addCell(new PdfPCell(new Phrase("R$ " + valAtual, cellFont)));
            table.addCell(new PdfPCell(new Phrase(p.getStatus(), cellFont)));
            table.addCell(new PdfPCell(new Phrase(p.getFormaPagamento() != null ? p.getFormaPagamento() : "-", cellFont)));
        }

        doc.add(table);

        Paragraph resumo = new Paragraph(
                String.format("\nTotal Recebido: R$ %.2f   |   Total em Aberto (c/ Encargos RN04): R$ %.2f", totalRecebido, totalAberto),
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, new Color(249, 115, 22))
        );
        doc.add(resumo);
        doc.close();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=relatorio-financeiro-gym-control.pdf")
                .body(out.toByteArray());
    }
}