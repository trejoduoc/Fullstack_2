package cl.nomadico.api.service;

import cl.nomadico.api.dto.ProductRequest;
import cl.nomadico.api.exception.ProductNotFoundException;
import cl.nomadico.api.model.Product;
import cl.nomadico.api.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> findAll() {
        return repository.findAll();
    }

    public Product findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ProductNotFoundException(id));
    }

    @Transactional
    public Product create(ProductRequest request) {
        return repository.save(toProduct(request, new Product()));
    }

    @Transactional
    public Product update(Long id, ProductRequest request) {
        Product product = repository.findById(id).orElseThrow(() -> new ProductNotFoundException(id));
        return repository.save(toProduct(request, product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = repository.findById(id).orElseThrow(() -> new ProductNotFoundException(id));
        repository.delete(product);
    }

    private Product toProduct(ProductRequest request, Product product) {
        product.setName(request.name().trim());
        product.setCategory(request.category().trim());
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setOffer(Boolean.TRUE.equals(request.offer()));
        product.setDescription(request.description() == null ? "" : request.description().trim());
        return product;
    }
}