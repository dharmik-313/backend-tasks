import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { forwardRef, useRef, useState, type FormEvent, type Ref } from "react";
import ReCAPTCHA from "react-google-recaptcha";

export const LoginForm = forwardRef(
  (
    {
      className,
      handleSubmit,
      captcha,
      ...props
    }: React.ComponentProps<"div"> & {
      handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
      captcha: boolean;
    },
    ref: Ref<ReCAPTCHA>,
  ) => {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <Card>
          <CardHeader>
            <CardTitle>Login to your account</CardTitle>
            <CardDescription>
              Enter your email below to login to your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="m@example.com"
                    required
                  />
                </Field>
                <Field>
                  <div className="flex items-center">
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    name="password"
                    required
                  />
                </Field>
                {captcha && (
                  <Field>
                    <ReCAPTCHA
                      ref={ref}
                      sitekey="6Ldbu1QsAAAAAEKFcy0reEo7rw_lSiS2XRm5sesQ"
                      theme="dark"
                    />
                  </Field>
                )}
                <Field>
                  <Button type="submit">Login</Button>
                  {/*<Button variant="outline" type="button">
                  Login with Google
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <a href="#">Sign up</a>
                </FieldDescription>*/}
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  },
);
