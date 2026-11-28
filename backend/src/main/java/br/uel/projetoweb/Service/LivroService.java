package br.uel.projetoweb.Service;

import br.uel.projetoweb.Exception.LivroNaoEncontradoException;
import br.uel.projetoweb.Model.Livro;
import br.uel.projetoweb.Repository.LivroRepository;
import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.data.domain.Example;
//import org.springframework.data.domain.ExampleMatcher;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
//import org.springframework.web.multipart.MultipartFile;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.multipart.MultipartFile;

//import java.io.IOException;
//import java.nio.file.Files;
//import java.nio.file.Path;
//import java.nio.file.Paths;
//import java.nio.file.StandardCopyOption;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class LivroService {

    @Autowired
    private LivroRepository livroRepository;

    public List<Livro> listarLivros() {
        return livroRepository.findAll(Sort.by("titulo").ascending());
    }

    private String salvarImagem(MultipartFile imagem) {

        if (imagem == null || imagem.isEmpty()) {
            return null;
        }

        try {
            Path diretorio = Paths.get("uploads/livros");

            Files.createDirectories(diretorio);

            String extensao = "";

            String nomeOriginal = imagem.getOriginalFilename();

            if (nomeOriginal != null && nomeOriginal.contains(".")) {
                extensao = nomeOriginal.substring(
                        nomeOriginal.lastIndexOf(".")
                );
            }

            String nomeArquivo = UUID.randomUUID() + extensao;

            Path destino = diretorio.resolve(nomeArquivo);

            Files.copy(
                    imagem.getInputStream(),
                    destino,
                    StandardCopyOption.REPLACE_EXISTING
            );

            return nomeArquivo;

        } catch (IOException e) {
            throw new RuntimeException("Erro ao salvar imagem", e);
        }
    }

    public Livro cadastrarLivro(Livro livro, MultipartFile imagem){
        if(livroRepository.existsByIsbn(livro.getIsbn())){
            throw new IllegalArgumentException("ISBN já cadastrado");
        }

        if(imagem != null && !imagem.isEmpty()){
            String nomeImagem = salvarImagem(imagem);
            livro.setImagem(nomeImagem);
        }

        return livroRepository.save(livro);
    }

    //public Livro buscarLivroPorId(Long id){
    //   return livroRepository.findById(id).orElse(null);
    //}

    public Livro atualizarLivro(Long id, Livro livroAtualizado, MultipartFile imagem){
        Livro livro = livroRepository.findById(id)
                .orElseThrow(() -> new LivroNaoEncontradoException(id));

        if(livroRepository.existsByIsbnAndIdNot(livroAtualizado.getIsbn(),id)){
            throw new DataIntegrityViolationException("ISBN já cadastrado");
        }
        livro.setTitulo(livroAtualizado.getTitulo());
        livro.setAutor(livroAtualizado.getAutor());
        livro.setIsbn(livroAtualizado.getIsbn());
        livro.setEdicao(livroAtualizado.getEdicao());
        livro.setAno(livroAtualizado.getAno());
        livro.setExemplar(livroAtualizado.getExemplar());

        if(imagem != null && !imagem.isEmpty()){
            String nomeImagem = salvarImagem(imagem);
            livro.setImagem(nomeImagem);
        }

        return livroRepository.save(livro);
    }

    public void excluirLivro(Long id) {
        if (!livroRepository.existsById(id)) {
            throw new LivroNaoEncontradoException(id);
        }
        livroRepository.deleteById(id);
    }
}
