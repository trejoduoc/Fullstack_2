package cl.nomadico.api;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.nomadico.api.model.Product;
import cl.nomadico.api.repository.ProductRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "DATABASE_URL=jdbc:sqlite:./target/nomadico-test.db",
        "APP_ADMIN_USERNAME=admin",
        "APP_ADMIN_PASSWORD=12345678",
        "APP_USER_USERNAME=usuario",
        "APP_USER_PASSWORD=12345678"
})
class ProductApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProductRepository repository;

    private Long productId;

    @BeforeEach
    void resetProducts() {
        repository.deleteAll();
        Product product = new Product();
        product.setName("Carpa de prueba");
        product.setCategory("Alquiler");
        product.setPrice(BigDecimal.valueOf(15000));
        product.setStock(5);
        product.setOffer(false);
        product.setDescription("Producto de prueba");
        productId = repository.save(product).getId();
    }

    @Test
    void publicCanListSeededProducts() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());
    }

    @Test
    void publicCanReadAProduct() throws Exception {
        mockMvc.perform(get("/api/products/{id}", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(productId));
    }

    @Test
    void missingProductReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/products/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("No se encontró")));
    }

    @Test
    void mutationRequiresAnAuthenticatedAdministrator() throws Exception {
        mockMvc.perform(post("/api/products")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validProduct()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void normalUserCannotCreateProduct() throws Exception {
        mockMvc.perform(post("/api/products")
                        .with(user("usuario").roles("USER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validProduct()))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorCanCreateProduct() throws Exception {
        mockMvc.perform(post("/api/products")
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validProduct()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Producto de prueba"));
    }

    @Test
    void invalidProductReturnsFieldErrors() throws Exception {
        mockMvc.perform(post("/api/products")
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\" \",\"category\":\"\",\"price\":-10,\"stock\":-1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.name").exists())
                .andExpect(jsonPath("$.details.price").exists());
    }

    @Test
    void administratorCanUpdateProduct() throws Exception {
        mockMvc.perform(put("/api/products/{id}", productId)
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Producto actualizado\",\"category\":\"Accesorios\","
                                + "\"price\":12000,\"stock\":3,\"offer\":false,\"description\":\"Edición\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Producto actualizado"));
    }

    @Test
    void administratorCanDeleteProduct() throws Exception {
        mockMvc.perform(delete("/api/products/{id}", productId)
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    void csrfEndpointReturnsTokenForTheFrontend() throws Exception {
        mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void validCredentialsCreateAnAuthenticatedSession() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"12345678\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("admin"))
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void normalUserCanCreateAnAuthenticatedSession() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"usuario\",\"password\":\"12345678\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("usuario"))
                .andExpect(jsonPath("$.role").value("USER"));
    }

    @Test
    void invalidCredentialsAreRejected() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"incorrecta\"}"))
                .andExpect(status().isUnauthorized());
    }

    private String validProduct() {
        return "{\"name\":\"Producto de prueba\",\"category\":\"Accesorios\","
                + "\"price\":12000,\"stock\":4,\"offer\":false,\"description\":\"Prueba API\"}";
    }
}