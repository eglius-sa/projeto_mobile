package br.uel.projetoweb.Config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        String caminho = Paths.get("uploads/livros/")
                .toAbsolutePath()
                .toUri()
                .toString();
        registry.addResourceHandler("/uploads/livros/**").addResourceLocations(caminho);
    }
}
