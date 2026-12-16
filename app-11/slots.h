#ifndef APP11_SLOTS_H_
#define APP11_SLOTS_H_

#include <stdbool.h>
#include <stdint.h>

bool parse_number(const char **args, unsigned base, uint32_t *out);
int slot_command(const char *cmd);
void slot_cancel(void);
int slot_poll(void);

#endif
