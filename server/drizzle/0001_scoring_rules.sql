CREATE TABLE "scoring_rules" (
	"season_number" integer NOT NULL,
	"outcome_type" text NOT NULL,
	"points" numeric NOT NULL,
	CONSTRAINT "scoring_rules_season_number_outcome_type_pk" PRIMARY KEY("season_number","outcome_type")
);
--> statement-breakpoint
ALTER TABLE "scoring_rules" ADD CONSTRAINT "scoring_rules_season_number_seasons_number_fk" FOREIGN KEY ("season_number") REFERENCES "public"."seasons"("number") ON DELETE no action ON UPDATE no action;