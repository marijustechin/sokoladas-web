import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common";
import type { FastifyReply } from "fastify";
import { ZodError } from "zod";
import { AppError } from "./app-error";

interface ErrorBody {
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("API");

  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<FastifyReply>();

    if (exception instanceof AppError) {
      const body: ErrorBody = {
        error: {
          code: exception.code,
          message: exception.message,
          ...(exception.fieldErrors ? { fieldErrors: exception.fieldErrors } : {}),
        },
      };
      void reply.status(exception.statusCode).send(body);
      return;
    }

    if (exception instanceof ZodError) {
      void reply.status(422).send({
        error: {
          code: "VALIDATION",
          message: "Patikrinkite formos laukus",
          fieldErrors: Object.fromEntries(
            exception.issues.map((issue) => [
              issue.path.join(".") || "_form",
              [issue.message],
            ]),
          ),
        },
      } satisfies ErrorBody);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();
      const message =
        typeof response === "string"
          ? response
          : typeof response === "object" && response !== null && "message" in response
            ? String((response as { message: unknown }).message)
            : exception.message;
      void reply.status(status).send({
        error: { code: status === 404 ? "NOT_FOUND" : "HTTP_ERROR", message },
      } satisfies ErrorBody);
      return;
    }

    this.logger.error(
      exception instanceof Error ? exception.stack ?? exception.message : String(exception),
    );
    void reply.status(500).send({
      error: {
        code: "INTERNAL",
        message: "Įvyko netikėta klaida. Bandykite dar kartą.",
      },
    } satisfies ErrorBody);
  }
}
