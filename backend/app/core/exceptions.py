"""
Excepciones base del sistema
"""

class DomainException(Exception):
    """Excepción base para violaciones de reglas de negocio"""
    pass

class BusinessRuleValidationException(DomainException):
    """Violación de una regla o invariante del dominio"""
    pass
