package br.uel.projetoweb.Controller;

import br.uel.projetoweb.Model.Livro;
import br.uel.projetoweb.Service.LivroService;
//import ch.qos.logback.core.model.Model;
import jakarta.validation.Valid;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
import org.apache.coyote.Request;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
//import java.util.List;
//package br.uel.Livro.Controller;
//import br.uel.Livro.Service.LivroService;
//import br.uel.Livro.Model;
//import jakarta.validation.Valid;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
//import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;

@RestController
@RequestMapping("/api/Livros")
public class LivroController {
    private final LivroService service;

    @Autowired
    public LivroController(LivroService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Livro>> listar() {
        return ResponseEntity.ok(service.listarLivros());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Livro> cadastrar(@Valid @RequestBody Livro livro,
                                           @RequestParam(value = "imagem", required = false) MultipartFile imagem) {
        Livro salvo = service.cadastrarLivro(livro, imagem);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Livro> atualizar(@PathVariable Long id,
                                           @Valid @RequestBody Livro livro,
                                           @RequestParam(value = "imagem", required = false) MultipartFile imagem) {
        Livro atualizado = service.atualizarLivro(id, livro, imagem);
        return ResponseEntity.ok(atualizado);

    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        service.excluirLivro(id);
        return ResponseEntity.noContent().build();
    }
}
