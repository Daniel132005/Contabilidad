from app.core.exceptions import BusinessRuleValidationException

class UnbalancedJournalEntryError(BusinessRuleValidationException):
    """Lanzada cuando la suma de Débitos no es igual a la suma de Créditos (Partida Doble)"""
    def __init__(self, debit_total, credit_total, difference):
        super().__init__(
            f"El asiento contable está descuadrado: Total Debe = {debit_total}, "
            f"Total Haber = {credit_total}. Diferencia = {difference}"
        )
        self.debit_total = debit_total
        self.credit_total = credit_total
        self.difference = difference

class NonPostableAccountError(BusinessRuleValidationException):
    """Lanzada cuando se intenta asentar en una cuenta de agrupación (padre) no imputable"""
    def __init__(self, account_code, account_name):
        super().__init__(
            f"La cuenta '{account_code} - {account_name}' es de agrupación/padre "
            f"y no admite movimientos directos. Debe seleccionar una cuenta de detalle (hoja)."
        )

class InvalidEntryLineError(BusinessRuleValidationException):
    """Lanzada cuando una línea de asiento tiene valores inconsistentes"""
    pass

class MinimumLinesRequiredError(BusinessRuleValidationException):
    """Lanzada cuando un asiento tiene menos de 2 líneas"""
    def __init__(self):
        super().__init__("Un asiento contable debe tener al menos dos líneas para cumplir la partida doble.")
