default app bootloader standalone all clean:
	$(MAKE) -C firmware $@

test:
	$(MAKE) -C tests/emulator

.PHONY: default app bootloader standalone all clean
