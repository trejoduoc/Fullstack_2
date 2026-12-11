package cl.nomadico.api;

import cl.nomadico.api.model.Product;
import cl.nomadico.api.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class NomadicoApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(NomadicoApiApplication.class, args);
    }

    @Bean
    CommandLineRunner seedProducts(ProductRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                        product("Carpa 2 Personas", "Alquiler", 15000, 5, false, "Carpas impermeables para clima frío."),
                        product("Chaquetón Montaña", "Reacondicionado", 45000, 2, true, "Prenda térmica reacondicionada."),
                        product("Hamaca Reciclada", "Accesorios", 12000, 10, false, "Hechas de hilo reciclado."),
                        product("Filtro de Agua", "Accesorios", 8000, 15, true, "Filtro portátil de alta eficiencia."),
                        product("Linterna Solar", "Accesorios", 5000, 20, false, "Carga solar rápida.")));
            }
        };
    }

    private Product product(String name, String category, int price, int stock, boolean offer, String description) {
        Product product = new Product();
        product.setName(name);
        product.setCategory(category);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setOffer(offer);
        product.setDescription(description);
        return product;
    }
}