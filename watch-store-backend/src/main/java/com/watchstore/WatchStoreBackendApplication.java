package com.watchstore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync // Bật tính năng chạy bất đồng bộ
public class WatchStoreBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(WatchStoreBackendApplication.class, args);
	}

}
